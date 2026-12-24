"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// [24.12.2026 · owner «футер большой — со всеми опциями сайта как принято», «убрать контакты в футер»]
// One place for every section of the site: solutions with their status (same statuses as the header menu),
// company pages, comparison pages, contacts and legal. Links are locale-aware (en = no prefix, ru = /ru).

type Item = { label: string; href: string; external?: boolean };
type Column = { title: string; items: Item[] };

const TRUSTPILOT = "https://www.trustpilot.com/review/upgrowplan.com";

const content: Record<"en" | "ru", {
  tagline: string;
  columns: Column[];
  contactsTitle: string;
  copyright: string;
  privacy: string;
  terms: string;
  review: string;
}> = {
  en: {
    tagline: "AI business planning on live market data. Every number has a source.",
    columns: [
      {
        title: "Solutions",
        items: [
          { label: "Market research · beta", href: "/solutions/marketResearch/descriptionPage" },
          { label: "Business plan · soon", href: "/ai-business-plan-generator" },
          { label: "Financial model · free", href: "/fin-model/model1" },
          { label: "Business Pulse · soon", href: "/solutions/businessPulse" },
          { label: "Focus Lab · paused", href: "/solutions/synthetic-customer-research" },
          { label: "Relocation · free", href: "/solutions/openAbroad" },
          { label: "All solutions →", href: "/solutions" },
        ],
      },
      {
        title: "Company",
        items: [
          { label: "About", href: "/about" },
          { label: "Why Upgrowplan", href: "/why-upgrowplan" },
          { label: "Consulting", href: "/products" },
          { label: "Pricing", href: "/pricing" },
          { label: "Blog", href: "/blog" },
          { label: "Contacts", href: "/contacts" },
        ],
      },
      {
        title: "Compare",
        items: [
          { label: "Growexa alternatives", href: "/alternatives/growexa" },
          { label: "PlanArmory alternatives", href: "/alternatives/planarmory" },
          { label: "PrometAI alternatives", href: "/alternatives/prometai" },
          { label: "Upmetrics alternatives", href: "/alternatives/upmetrics" },
        ],
      },
    ],
    contactsTitle: "Contacts",
    copyright: "All rights reserved.",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    review: "Review us on Trustpilot",
  },
  ru: {
    tagline: "ИИ-планирование бизнеса на живых данных рынка. У каждой цифры есть источник.",
    columns: [
      {
        title: "Решения",
        items: [
          { label: "Анализ рынка · бета", href: "/solutions/marketResearch/descriptionPage" },
          { label: "Бизнес-план · скоро", href: "/ai-business-plan-generator" },
          { label: "Финмодель · бесплатно", href: "/fin-model/model1" },
          { label: "Business Pulse · скоро", href: "/solutions/businessPulse" },
          { label: "Focus Lab · на паузе", href: "/solutions/synthetic-customer-research" },
          { label: "Релокация · бесплатно", href: "/solutions/openAbroad" },
          { label: "Все решения →", href: "/solutions" },
        ],
      },
      {
        title: "Компания",
        items: [
          { label: "О нас", href: "/about" },
          { label: "Почему Upgrowplan", href: "/why-upgrowplan" },
          { label: "Консалтинг", href: "/products" },
          { label: "Тарифы", href: "/pricing" },
          { label: "Блог", href: "/blog" },
          { label: "Контакты", href: "/contacts" },
        ],
      },
      {
        title: "Сравнения",
        items: [
          { label: "Альтернативы Growexa", href: "/alternatives/growexa" },
          { label: "Альтернативы PlanArmory", href: "/alternatives/planarmory" },
          { label: "Альтернативы PrometAI", href: "/alternatives/prometai" },
          { label: "Альтернативы Upmetrics", href: "/alternatives/upmetrics" },
        ],
      },
    ],
    contactsTitle: "Контакты",
    copyright: "Все права защищены.",
    privacy: "Политика конфиденциальности",
    terms: "Пользовательское соглашение",
    review: "Отзыв на Trustpilot",
  },
};

const CONTACTS: Item[] = [
  { label: "info@upgrowplan.com", href: "mailto:info@upgrowplan.com", external: true },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/upgrowplan", external: true },
  { label: "Telegram", href: "https://t.me/upgrowplan", external: true },
];

const linkStyle = { textDecoration: "none", color: "#0785f6" } as const;
const titleStyle = { color: "#1e6078", fontWeight: 600, fontSize: "0.95rem", marginBottom: "0.6rem" } as const;

export default function Footer() {
  const pathname = usePathname() || "/";
  const locale = pathname.startsWith("/ru") ? "ru" : "en";
  const t = content[locale];

  // en = no prefix, ru = /ru prefix; root "/" maps to "/ru" (no trailing slash redirect)
  const localePath = (path: string) => (locale === "en" ? path : path === "/" ? "/ru" : `/ru${path}`);

  const renderItem = (item: Item) =>
    item.external ? (
      <a
        href={item.href}
        target={item.href.startsWith("mailto:") ? undefined : "_blank"}
        rel={item.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
        style={linkStyle}
      >
        {item.label}
      </a>
    ) : (
      <Link href={localePath(item.href)} style={linkStyle}>
        {item.label}
      </Link>
    );

  return (
    <footer className="bg-light site-footer" style={{ borderTop: "1px solid #e3e8ee" }}>
      <div className="container py-4 small">
        <div className="row g-4">
          <div className="col-12 col-lg-3">
            <Link href={localePath("/")} style={{ ...linkStyle, color: "#1e6078", fontWeight: 700, fontSize: "1.05rem" }}>
              Upgrowplan
            </Link>
            <p className="text-muted mt-2 mb-3">{t.tagline}</p>
            <div style={titleStyle}>{t.contactsTitle}</div>
            <ul className="list-unstyled mb-0">
              {CONTACTS.map((item) => (
                <li key={item.href} className="mb-1">{renderItem(item)}</li>
              ))}
            </ul>
          </div>
          {t.columns.map((col) => (
            <div key={col.title} className="col-6 col-md-4 col-lg-3">
              <div style={titleStyle}>{col.title}</div>
              <ul className="list-unstyled mb-0">
                {col.items.map((item) => (
                  <li key={item.href} className="mb-1">{renderItem(item)}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div
          className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-4 pt-3"
          style={{ borderTop: "1px solid #e3e8ee" }}
        >
          <div className="text-muted">
            © {new Date().getFullYear()} Upgrowplan. {t.copyright}
          </div>
          <ul className="list-inline mb-0">
            <li className="list-inline-item">
              <Link href={localePath("/privacy")} style={linkStyle}>{t.privacy}</Link>
            </li>
            <li className="list-inline-item">
              <Link href={`${localePath("/privacy")}#terms`} style={linkStyle}>{t.terms}</Link>
            </li>
            {/* [23.12.2026 · owner «C 1 да»] INFO.md TODO 31 — profile claimed Nov 2026; the same link for everyone */}
            <li className="list-inline-item">
              <a href={TRUSTPILOT} target="_blank" rel="noopener noreferrer" style={linkStyle}>
                {t.review}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
