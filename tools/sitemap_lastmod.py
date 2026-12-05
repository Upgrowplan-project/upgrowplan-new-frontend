"""[05.12.2026 · owner «да»: auto-indexing] Keep <lastmod> in public/sitemap-0.xml true, so Google (sitemap) and Bing
(monitoring's IndexNow task re-sends any URL whose lastmod changed) learn about edited pages without manual requests.

Before: lastmod was edited by hand and lagged months (the MarketSense page said 2026-05-21 after the 05.12 change).

  python tools/sitemap_lastmod.py --staged     pre-commit: URLs whose page files are staged → today; re-stages the sitemap
  python tools/sitemap_lastmod.py --backfill   once: lastmod = last commit date of the page files (never moves back)
  python tools/sitemap_lastmod.py --check      print what --backfill would change, write nothing

A URL maps to page*.tsx in app/[locale]<path>/ and app<path>/ plus the explicit EXTRA sources below. A URL with no
source file is reported and left untouched. Standard library only."""
import datetime as dt
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITEMAP = ROOT / "public" / "sitemap-0.xml"
SITE = "https://www.upgrowplan.com"

# Content of these URLs also lives outside their page folder (prefix match on repo paths)
EXTRA = {
    "/solutions/marketResearch/descriptionPage": ["components/MarketResearchExamples.tsx"],
    "/blog": ["app/blog/staticPosts.ts", "app/blog/articles/"],
    "/alternatives/": ["app/[locale]/alternatives/[slug]/", "app/alternatives/AlternativesPage.tsx", "lib/alternatives/data.ts"],
}


def git(*args: str) -> str:
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, encoding="utf-8").stdout


def sources(path: str) -> list[str]:
    """Repo-relative source paths (files or folder prefixes) of an EN path like /solutions/x."""
    out = []
    if not path.startswith("/alternatives/"):
        for base in (f"app/[locale]{'' if path == '/' else path}", f"app{'' if path == '/' else path}"):
            folder = ROOT / base
            if folder.is_dir():
                out += [f"{base}/{f.name}" for f in folder.glob("page*.tsx")]
    for key, extra in EXTRA.items():
        if path == key or (key.endswith("/") and path.startswith(key)):
            out += extra
    return sorted(set(out))


def en_path(url: str) -> str:
    p = url.removeprefix(SITE) or "/"
    if p == "/ru":
        return "/"
    return p.removeprefix("/ru") if p.startswith("/ru/") else p


def touched(srcs: list[str], files: list[str]) -> bool:
    return any(f == s or (s.endswith("/") and f.startswith(s)) for s in srcs for f in files)


def last_commit_date(srcs: list[str]) -> str | None:
    if not srcs:
        return None
    return git("log", "-1", "--format=%cs", "--", *srcs).strip() or None


def rewrite(xml: str, new: dict[str, str]) -> str:
    def repl(m: re.Match) -> str:
        block = m.group(0)
        loc = re.search(r"<loc>([^<]+)</loc>", block).group(1)
        if loc in new:
            block = re.sub(r"<lastmod>[^<]*</lastmod>", f"<lastmod>{new[loc]}</lastmod>", block)
        return block
    return re.sub(r"<url>.*?</url>", repl, xml, flags=re.S)


def main(mode: str) -> int:
    raw = SITEMAP.read_bytes()
    xml = raw.decode("utf-8")
    current = dict(re.findall(r"<loc>([^<]+)</loc>\s*<lastmod>([^<]*)</lastmod>", xml))
    today = dt.date.today().isoformat()
    staged = git("diff", "--cached", "--name-only").split() if mode == "--staged" else []
    new, unmapped = {}, []
    for url, lm in current.items():
        srcs = sources(en_path(url))
        if not srcs:
            unmapped.append(url)
            continue
        if mode == "--staged":
            if touched(srcs, staged) and lm != today:
                new[url] = today
        else:
            d = last_commit_date(srcs)
            if d and d > lm:  # a ratchet: never move a date back
                new[url] = d
    for url, d in sorted(new.items()):
        print(f"[sitemap-lastmod] {url.removeprefix(SITE) or '/'}: {current[url]} -> {d}")
    if unmapped and mode != "--staged":
        print(f"[sitemap-lastmod] no source files, left as is: {[u.removeprefix(SITE) for u in unmapped]}")
    if new and mode != "--check":
        out = rewrite(xml, new)
        SITEMAP.write_bytes(out.encode("utf-8"))
        if mode == "--staged":
            git("add", str(SITEMAP.relative_to(ROOT)).replace("\\", "/"))
    return 0


if __name__ == "__main__":
    m = sys.argv[1] if len(sys.argv) > 1 else "--check"
    if m not in ("--staged", "--backfill", "--check"):
        sys.exit(__doc__)
    sys.exit(main(m))
