import { getCanonicalBlogPosts } from "@/app/blog/getBlogPosts";

const SITE_URL = "https://www.upgrowplan.com";

export const dynamic = "force-dynamic";
export const revalidate = 3600; // refresh every hour

export async function GET() {
  const posts = await getCanonicalBlogPosts();

  const urls = posts
    .filter((p) => p.slug)
    .map((p) => {
      const slug = p.slug!;
      const enUrl = `${SITE_URL}/blog/${slug}`;
      const ruUrl = `${SITE_URL}/ru/blog/${slug}`;
      // [05.12.2026] Last edit of each language version, not creation: an edited page must tell Google (and IndexNow
      // in monitoring) it changed; readers still see createdAt on the page.
      const day = (d?: string) => (d ? d.slice(0, 10) : new Date().toISOString().slice(0, 10));
      const lastmodEn = day(p.updatedAtEn || p.createdAt);
      const lastmodRu = day(p.updatedAtRu || p.createdAt);
      // [19.12.2026] Only addresses with text in their own language (same rule as the page's canonical): an address
      // showing the other language's text is a duplicate, not a page of its own
      const hasEn = !!(p.messageEn || p.bodyEn) || !(p.messageRu || p.bodyRu);
      const hasRu = !!(p.messageRu || p.bodyRu);
      const alternates = [
        hasEn ? `\n    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/>` : "",
        hasRu ? `\n    <xhtml:link rel="alternate" hreflang="ru" href="${ruUrl}"/>` : "",
        `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${hasEn ? enUrl : ruUrl}"/>`,
      ].join("");
      const entry = (loc: string, lastmod: string) => `
  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>${alternates}
  </url>`;

      return (hasEn ? entry(enUrl, lastmodEn) : "") + (hasRu ? entry(ruUrl, lastmodRu) : "");
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml"
>${urls}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
