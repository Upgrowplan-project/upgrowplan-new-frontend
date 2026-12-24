"use client";

import Image from "next/image";
import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useIsAdmin } from "./useIsAdmin";

// Simple inline translations - no next-intl
const translations = {
  en: {
    products: "Consulting",
    pricing: "Pricing",
    solutions: "Solutions",
    blog: "Blog",
    about: "About",
    contact: "Contact",
    login: "Log In",
    logout: "Logout",
    account: "Account",
    monitoring: "Monitoring",
    menu: "Menu",
    allSolutions: "All Solutions →",
  },
  ru: {
    products: "Консалтинг",
    pricing: "Тарифы",
    solutions: "Решения",
    blog: "Блог",
    about: "О нас",
    contact: "Контакты",
    login: "Вход",
    logout: "Выход",
    account: "Аккаунт",
    monitoring: "Мониторинг",
    menu: "Меню",
    allSolutions: "Все решения →",
  },
};

// [21.12 · owner «вариант А»] what works today first; every item says its status (beta / soon / paused / free)
const SOLUTIONS_ITEMS = {
  en: [
    { label: "Market research · beta", href: "/solutions/marketResearch/descriptionPage" },
    { label: "Business plan · soon", href: "/solutions/plan" },
    { label: "Business Pulse · soon", href: "/solutions/businessPulse" },
    { label: "Focus Lab · paused", href: "/solutions/synthetic-customer-research" },
    { label: "Relocation · free", href: "/solutions/openAbroad" },
  ],
  ru: [
    { label: "Анализ рынка · бета", href: "/solutions/marketResearch/descriptionPage" },
    { label: "Бизнес-план · скоро", href: "/solutions/plan" },
    { label: "Business Pulse · скоро", href: "/solutions/businessPulse" },
    { label: "Focus Lab · на паузе", href: "/solutions/synthetic-customer-research" },
    { label: "Релокация · бесплатно", href: "/solutions/openAbroad" },
  ],
};

// Module-scope: a component defined inside HeaderContent() gets a new identity on every render,
// so React remounted the <svg> on each click; the click's target became a detached node and
// the outside-click handler saw it as "outside" → dropdown closed immediately after opening.
const GlobeIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
    <ellipse cx="12" cy="12" rx="4.5" ry="9" stroke="currentColor" strokeWidth="1.4" />
    <path d="M3 12h18M5 8h14M5 16h14" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

// Head-and-shoulders icon for the account link; filled when signed in
const PersonIcon = ({ filled }: { filled: boolean }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.8" fill={filled ? "currentColor" : "none"} />
    <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill={filled ? "currentColor" : "none"} />
  </svg>
);

function HeaderContent() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  // [24.10] пункт «Мониторинг» — только админу; одна проверка с мобильным меню (useIsAdmin)
  const isAdmin = useIsAdmin();
  const [solutionsOpen, setSolutionsOpen] = useState(false);

  const router = useRouter();
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();

  // Determine locale from pathname
  const isRussian = pathname.startsWith("/ru");
  const locale = isRussian ? "ru" : "en";
  const t = translations[locale];

  const query = searchParams
    ? searchParams.toString()
      ? `?${searchParams.toString()}`
      : ""
    : "";

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem("token"));
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // composedPath() is captured at dispatch time, so it stays correct even if React
      // re-rendered (and detached) the clicked node before the event reached document.
      const path = event.composedPath() as Element[];
      const inside = (cls: string) =>
        path.some((el) => el instanceof Element && el.classList.contains(cls));
      if (!inside("solutions-dropdown-container")) {
        setSolutionsOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // Extract the path without locale for building hrefs
  const pathWithoutLocale = pathname.replace(/^\/(en|ru)/, "") || "/";
  const baseHref = pathWithoutLocale === "" ? "/" : pathWithoutLocale;

  // Function to switch locale while preserving current path
  const switchLocale = (newLocale: string) => {
    // Save locale preference to cookie
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000`; // 1 year

    // For 'en', don't add prefix; for 'ru', add /ru prefix
    const localePrefix = newLocale === "en" ? "" : `/${newLocale}`;
    // If baseHref is "/", we want just the locale prefix (or empty for en)
    const pathPart = baseHref === "/" ? "" : baseHref;
    const newPath = `${localePrefix}${pathPart}${query}` || "/";
    router.push(newPath);
  };

  const homeLink = locale === "en" ? "/" : "/ru";
  const otherLocale = locale === "en" ? "ru" : "en";
  return (
    <header style={{ position: "sticky", top: 0, zIndex: 5000, margin: 0, overflow: "visible" }}>
      <nav
        className="navbar navbar-expand-md navbar-light"
        style={{
          backgroundColor: "#d7ecf6",
          margin: 0,
          padding: "0.5rem 1rem",
          overflow: "visible",
        }}
      >
        {/* Mobile: Home icon on the left */}
        <div className="mobile-home-icon">
          <Link
            href={homeLink}
            style={{
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            title="Home"
          >
            <Image
              src="/icons/home-icon.png"
              alt="Home"
              width={32}
              height={32}
              sizes="32px"
              priority={false}
              style={{ maxWidth: "100%", height: "auto" }}
            />
          </Link>
        </div>

        {/* Logo and Brand Name */}
        <Link
          href={homeLink}
          className="navbar-brand d-flex align-items-center"
          style={{
            marginRight: "auto",
          }}
        >
          <Image
            src="/LogoUpGrowSmall2.png"
            alt="Up&Grow Logo"
            width={40}
            height={40}
            style={{ maxWidth: "100%", height: "auto" }}
          />
          <span
            className="ms-2"
            style={{
              color: "#1e6078",
              fontWeight: "bold",
              fontFamily:
                'var(--font-inter), "Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif',
              letterSpacing: "0.01em",
            }}
          >
            Upgrowplan
          </span>
        </Link>

        {/* Mobile: Language switcher (Globe) on the right */}
        <div className="mobile-language-switcher">
          <button
            onClick={() => switchLocale(locale === "en" ? "ru" : "en")}
            style={{
              background: "none",
              border: "none",
              color: "#01346e",
              fontSize: "1.5rem",
              cursor: "pointer",
              padding: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginLeft: "0.5rem",
            }}
            aria-label="Switch language"
            title={locale === "en" ? "Переключить на РУ" : "Switch to EN"}
          >
            <GlobeIcon />
          </button>
        </div>

        {/* Desktop burger menu */}
        <button
          className="navbar-toggler"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-controls="navbarNav"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Collapsible navigation menu */}
        <div
          className={`collapse navbar-collapse ${menuOpen ? "show" : ""}`}
          id="navbarNav"
        >
          <ul className="navbar-nav ms-auto mb-2 mb-md-0">
            {/* Solutions with dropdown */}
            <li
              className="nav-item solutions-dropdown-container"
              style={{ position: "relative" }}
              onMouseEnter={() => setSolutionsOpen(true)}
              onMouseLeave={() => setSolutionsOpen(false)}
            >
              <button
                type="button"
                onClick={() => setSolutionsOpen((v) => !v)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#0785f6",
                  fontSize: "1rem",
                  cursor: "pointer",
                  padding: "0.5rem 0.75rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.25rem",
                  fontWeight: 400,
                }}
              >
                {t.solutions}
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="currentColor"
                  style={{
                    transition: "transform 0.2s",
                    transform: solutionsOpen ? "rotate(180deg)" : "rotate(0deg)",
                    marginTop: "1px",
                  }}
                >
                  <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                </svg>
              </button>

              {solutionsOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: "100%",
                    left: 0,
                    backgroundColor: "#ffffff",
                    border: "1px solid #d0d0d0",
                    borderRadius: "10px",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                    zIndex: 5002,
                    minWidth: "210px",
                    paddingTop: "6px",
                    paddingBottom: "6px",
                  }}
                >
                  {SOLUTIONS_ITEMS[locale].map((item) => (
                    <Link
                      key={item.href}
                      href={locale === "en" ? item.href : `/ru${item.href}`}
                      onClick={() => { setSolutionsOpen(false); setMenuOpen(false); }}
                      style={{
                        display: "block",
                        padding: "0.55rem 1rem",
                        color: "#1e293b",
                        textDecoration: "none",
                        fontSize: "0.92rem",
                        transition: "background-color 0.15s",
                        whiteSpace: "nowrap",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f0f7ff")}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                    >
                      {item.label}
                    </Link>
                  ))}
                  <div style={{ borderTop: "1px solid #eee", margin: "6px 0" }} />
                  <Link
                    href={locale === "en" ? "/solutions" : "/ru/solutions"}
                    onClick={() => { setSolutionsOpen(false); setMenuOpen(false); }}
                    style={{
                      display: "block",
                      padding: "0.55rem 1rem",
                      color: "#0785f6",
                      textDecoration: "none",
                      fontSize: "0.92rem",
                      fontWeight: 600,
                      transition: "background-color 0.15s",
                      whiteSpace: "nowrap",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f0f7ff")}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                  >
                    {t.allSolutions}
                  </Link>
                </div>
              )}
            </li>
            <li className="nav-item">
              <Link
                href={locale === "en" ? "/products" : "/ru/products"}
                className="nav-link"
                style={{ color: "#0785f6" }}
              >
                {t.products}
              </Link>
            </li>
            {/* [24.12.2026 · owner «ссылка везде»] */}
            <li className="nav-item">
              <Link
                href={locale === "en" ? "/pricing" : "/ru/pricing"}
                className="nav-link"
                style={{ color: "#0785f6" }}
              >
                {t.pricing}
              </Link>
            </li>
            <li className="nav-item">
              <Link
                href={locale === "en" ? "/blog" : "/ru/blog"}
                className="nav-link"
                style={{ color: "#0785f6" }}
              >
                {t.blog}
              </Link>
            </li>
            <li className="nav-item">
              <Link
                href={locale === "en" ? "/about" : "/ru/about"}
                className="nav-link"
                style={{ color: "#0785f6" }}
              >
                {t.about}
              </Link>
            </li>
            {isAdmin && (
              <li className="nav-item">
                <Link
                  href={locale === "en" ? "/monitoring" : "/ru/monitoring"}
                  className="nav-link"
                  style={{ color: "#0785f6" }}
                >
                  {t.monitoring}
                </Link>
              </li>
            )}
            {/* [24.12.2026 · owner «вместо аккаунт иконка головы»] one icon for both states; the text stays as tooltip + aria-label */}
            <li className="nav-item d-flex align-items-center">
              <Link
                href={
                  isLoggedIn
                    ? locale === "en"
                      ? "/account"
                      : "/ru/account"
                    : locale === "en"
                      ? "/auth"
                      : "/ru/auth"
                }
                className="nav-link d-flex align-items-center"
                style={{ color: "#0785f6" }}
                title={isLoggedIn ? t.account : t.login}
                aria-label={isLoggedIn ? t.account : t.login}
              >
                <PersonIcon filled={isLoggedIn} />
              </Link>
            </li>
            {/* [24.12.2026 · owner «событие мышки на глобусе — появляется другой язык, нажатие переключает»;
                «меню при наведении прыгает влево — вместо/поверх глобуса появлялось ru/en»]
                the button keeps a fixed size; on hover (or keyboard focus) the globe fades out and the other
                language's code fades in on the same spot — nothing next to it moves; a click switches at once.
                Hover is pure CSS (.lang-switch in globals.css), so it works even before the page is hydrated */}
            <li
              className="nav-item d-flex align-items-center ms-2"
            >
              <button
                type="button"
                className="lang-switch"
                onClick={() => switchLocale(otherLocale)}
                style={{
                  position: "relative",
                  width: "34px",
                  height: "34px",
                  background: "none",
                  border: "none",
                  color: "#0785f6",
                  cursor: "pointer",
                  padding: 0,
                }}
                aria-label={otherLocale === "ru" ? "Переключить на русский" : "Switch to English"}
                title={otherLocale === "ru" ? "Переключить на русский" : "Switch to English"}
              >
                <span
                  aria-hidden="true"
                  className="lang-switch-globe"
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <GlobeIcon />
                </span>
                <span
                  aria-hidden="true"
                  className="lang-switch-code"
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.95rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                  }}
                >
                  {otherLocale}
                </span>
              </button>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
}

export default function Header() {
  return (
    <Suspense fallback={null}>
      <HeaderContent />
    </Suspense>
  );
}
