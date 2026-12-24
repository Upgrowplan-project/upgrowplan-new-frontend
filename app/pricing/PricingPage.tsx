"use client";

import { useState } from "react";
import Link from "next/link";
import { Modal } from "react-bootstrap";
import Header from "../../components/Header";
import { trackEvent } from "../../lib/trackEvent";
import { sendContactRequest, CONTACT_FAIL } from "../../lib/contact";

// [24.12.2026 · owner «pricing — 2+1»; «3 тарифа: Начальный — 2 ресёрча в месяц, Продвинутый — 6, Профессиональный — 20»;
// «по нажатию — Хорошие новости: сервис сейчас бесплатный, мы пришлём бета-приглашение, оставьте почту»;
// «это на обсуждение и проверку гипотез»; prices chosen «$19 / $39 / $99», yearly «−20%»;
// names «Б»: Старт / Launch — Рост / Growth — Агентство / Agency (readers: business owner / beginner and marketer / agency)]
// Hypothesis-test page: which tier and which billing people pick. Measured as events (lib/trackEvent → monitoring):
//   pricing_billing  "monthly" | "yearly"                       — the toggle
//   pricing_click    "tier=<id>;billing=<b>;price=<usd per month>" — a tier button
//   pricing_email    "tier=<id>;billing=<b>"                     — the beta request was accepted by monitoring
// The email itself goes through the same sender as the home-page beta form (lib/contact.ts → monitoring contacts).
// Prices are the one source below — the page text is built from them.

type Locale = "en" | "ru";
type Billing = "monthly" | "yearly";
type TierId = "launch" | "growth" | "agency";

const YEARLY_DISCOUNT = 0.2;

function ruPlural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}
const TIERS: { id: TierId; monthly: number; yearly: number; researches: number; recommended?: boolean }[] = [
  { id: "launch", monthly: 19, yearly: 15, researches: 2 },
  { id: "growth", monthly: 39, yearly: 31, researches: 6, recommended: true },
  { id: "agency", monthly: 99, yearly: 79, researches: 20 },
];

// [24.12.2026 · owner «2 как есть», «3 да»] what differs between plans. Status of each promise (for when plans become real):
//   verdict — in the report today (e.g. Berlin «pilot, not a launch»); repeat check — a new research of the same request;
//   20% off the express review and the answer times — the founder does them by hand;
//   report without the Upgrowplan logo — NOT built yet in MarketSense (to build before paid plans start).
const FEATURES: { tiers: TierId[]; en: string; ru: string }[] = [
  {
    tiers: ["launch", "growth", "agency"],
    en: "A plain-language verdict: launch, pilot first, or not worth it",
    ru: "Вердикт простыми словами: запускать, сначала пилот или не стоит",
  },
  {
    tiers: ["growth", "agency"],
    en: "Repeat check of the same market: how competitors' prices changed",
    ru: "Повторная проверка того же рынка: как изменились цены конкурентов",
  },
  {
    tiers: ["launch", "growth"],
    en: "20% off an express review of your plan by an expert",
    ru: "Скидка 20% на экспресс-разбор плана экспертом",
  },
  {
    tiers: ["agency"],
    en: "Report without the Upgrowplan logo — hand it to your client as your own",
    ru: "Отчёт без логотипа Upgrowplan — можно отдать клиенту как свой",
  },
];
const SUPPORT: Record<TierId, { en: string; ru: string }> = {
  launch: { en: "Email answers within 3 business days", ru: "Ответ на вопросы по почте — в течение 3 рабочих дней" },
  growth: { en: "Email answers within 2 business days", ru: "Ответ на вопросы по почте — в течение 2 рабочих дней" },
  agency: { en: "Email answers within 1 business day", ru: "Ответ на вопросы по почте — в течение 1 рабочего дня" },
};

const T = {
  en: {
    title: "Pricing",
    lead: "MarketSense AI — market research on live data: competitors and their real prices, reviews and market size, every number with a source.",
    after: "Plans after the end of the beta",
    monthly: "Monthly",
    yearly: "Yearly",
    yearlySave: `−${YEARLY_DISCOUNT * 100}%`,
    perMonth: "/ month",
    billedYearly: (y: number) => `billed yearly: $${y * 12} per year`,
    billedMonthly: "billed monthly",
    researches: (n: number) => `${n} market researches per month`,
    perResearch: (v: string) => `≈ $${v} per research`,
    names: { launch: "Launch", growth: "Growth", agency: "Agency" } as Record<TierId, string>,
    audience: {
      launch: "Check one or two business ideas before you invest",
      growth: "Compare locations, formats and prices — and keep an eye on the market",
      agency: "For marketers, consultants and agencies who research for clients",
    } as Record<TierId, string>,
    recommended: "Best for most",
    included: [
      "Competitors with their real prices and a link to each source",
      "Market size (TAM / SAM / SOM) with source and method",
      "Skeptic check of the assumptions",
      "Word report in English or Russian, saved in your account",
    ],
    choose: (name: string) => `Choose ${name}`,
    consulting: "Need a business plan or a review by an expert?",
    consultingLink: "Consulting",
    modalTitle: "Good news!",
    modalText: "The service is free right now. We'll send you a beta invitation to test it — leave your email:",
    emailPlaceholder: "you@email.com",
    send: "Get a beta invitation",
    consent: "By sending the form you agree to the",
    privacy: "Privacy Policy",
    done: "Done! We'll send the beta invitation to your email.",
    invalidEmail: "Enter a valid email.",
  },
  ru: {
    title: "Тарифы",
    lead: "MarketSense AI — исследование рынка на живых данных: конкуренты и их реальные цены, отзывы и объём рынка, у каждой цифры есть источник.",
    after: "Тарифы после окончания беты",
    monthly: "Помесячно",
    yearly: "За год",
    yearlySave: `−${YEARLY_DISCOUNT * 100}%`,
    perMonth: "в месяц",
    billedYearly: (y: number) => `при оплате за год: $${y * 12} в год`,
    billedMonthly: "при помесячной оплате",
    researches: (n: number) => `${n} ${ruPlural(n, "исследование", "исследования", "исследований")} рынка в месяц`,
    perResearch: (v: string) => `≈ $${v} за исследование`,
    names: { launch: "Старт", growth: "Рост", agency: "Агентство" } as Record<TierId, string>,
    audience: {
      launch: "Проверить одну-две бизнес-идеи до вложений",
      growth: "Сравнить локации, форматы и цены — и следить за рынком",
      agency: "Для маркетологов, консультантов и агентств, которые делают исследования для клиентов",
    } as Record<TierId, string>,
    recommended: "Подходит большинству",
    included: [
      "Конкуренты с реальными ценами и ссылкой на каждый источник",
      "Объём рынка (TAM / SAM / SOM) с источником и методом",
      "Проверка допущений скептиком",
      "Отчёт в Word на русском или английском, сохраняется в личном кабинете",
    ],
    choose: (name: string) => `Выбрать «${name}»`,
    consulting: "Нужен бизнес-план или разбор с экспертом?",
    consultingLink: "Консалтинг",
    modalTitle: "Хорошие новости!",
    modalText: "Сервис сейчас бесплатный. Мы пришлём вам бета-приглашение на тест — оставьте вашу почту:",
    emailPlaceholder: "ваш@email.com",
    send: "Получить бета-приглашение",
    consent: "Отправляя форму, вы соглашаетесь с",
    privacy: "Политикой конфиденциальности",
    done: "Готово! Пришлём бета-приглашение на вашу почту.",
    invalidEmail: "Укажите корректную почту.",
  },
};

// 3.95 → "4", 6.5 → "6.5", 7.75 → "7.8"
const fmt = (v: number) => String(Math.round(v * 10) / 10);

export default function PricingPage({ locale }: { locale: Locale }) {
  const t = T[locale];
  const [billing, setBilling] = useState<Billing>("monthly");
  const [chosen, setChosen] = useState<{ id: TierId; price: number } | null>(null);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error" | "invalid">("idle");

  const pick = (b: Billing) => {
    if (b === billing) return;
    setBilling(b);
    trackEvent("pricing_billing", b);
  };

  const open = (id: TierId, price: number) => {
    trackEvent("pricing_click", `tier=${id};billing=${billing};price=${price}`);
    setChosen({ id, price });
    setStatus("idle");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chosen) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus("invalid");
      return;
    }
    setStatus("sending");
    const ok = await sendContactRequest({
      locale,
      name: "",
      email: email.trim(),
      message: `Pricing beta request — MarketSense ${chosen.id} (${billing}, $${chosen.price}/mo) (${locale.toUpperCase()})`,
    });
    if (ok) trackEvent("pricing_email", `tier=${chosen.id};billing=${billing}`);
    setStatus(ok ? "done" : "error");
  };

  const toggleBtn = (active: boolean) =>
    ({
      border: "none",
      borderRadius: "999px",
      padding: "0.45rem 1.1rem",
      fontWeight: 600,
      backgroundColor: active ? "#0785f6" : "transparent",
      color: active ? "#fff" : "#1e6078",
      cursor: "pointer",
    }) as const;

  return (
    <div style={{ backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <Header />
      <main className="container py-5">
        <div className="text-center mb-4">
          <h1 style={{ color: "#1e6078" }}>{t.title}</h1>
          <p style={{ maxWidth: 720, margin: "0.5rem auto 0.25rem", fontSize: "1.05rem" }}>{t.lead}</p>
          <p className="text-muted" style={{ fontSize: "0.92rem" }}>{t.after}</p>
          <div
            className="pricing-toggle d-inline-flex mt-2"
            role="group"
            style={{ backgroundColor: "#e3f0fa", borderRadius: "999px", padding: "4px" }}
          >
            <button type="button" aria-pressed={billing === "monthly"} style={toggleBtn(billing === "monthly")} onClick={() => pick("monthly")}>
              {t.monthly}
            </button>
            <button type="button" aria-pressed={billing === "yearly"} style={toggleBtn(billing === "yearly")} onClick={() => pick("yearly")}>
              {t.yearly} <span style={{ fontWeight: 700, color: billing === "yearly" ? "#fff" : "#16a34a" }}>{t.yearlySave}</span>
            </button>
          </div>
        </div>

        <div className="row g-4 justify-content-center">
          {TIERS.map((tier) => {
            const price = billing === "monthly" ? tier.monthly : tier.yearly;
            const name = t.names[tier.id];
            return (
              <div className="col-12 col-md-6 col-lg-4" key={tier.id}>
                <div
                  className={`pricing-card h-100 d-flex flex-column${tier.recommended ? " pricing-card-recommended" : ""}`}
                  data-tier={tier.id}
                  style={{
                    backgroundColor: "#fff",
                    borderRadius: "14px",
                    padding: "1.6rem",
                    border: tier.recommended ? "2px solid #0785f6" : "1px solid #e3e8ee",
                    boxShadow: tier.recommended ? "0 10px 28px rgba(7,133,246,0.15)" : "none",
                    position: "relative",
                  }}
                >
                  {tier.recommended && (
                    <span
                      style={{
                        position: "absolute",
                        top: "-12px",
                        left: "50%",
                        transform: "translateX(-50%)",
                        backgroundColor: "#0785f6",
                        color: "#fff",
                        fontSize: "0.8rem",
                        fontWeight: 600,
                        padding: "0.2rem 0.8rem",
                        borderRadius: "999px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {t.recommended}
                    </span>
                  )}
                  <h2 style={{ color: "#1e6078", fontSize: "1.3rem", marginBottom: "0.3rem" }}>{name}</h2>
                  <p className="text-muted" style={{ minHeight: "3em", fontSize: "0.93rem" }}>{t.audience[tier.id]}</p>
                  <div style={{ marginBottom: "0.2rem" }}>
                    <span className="pricing-price" style={{ fontSize: "2.4rem", fontWeight: 700, color: "#1e293b" }}>${price}</span>{" "}
                    <span className="text-muted">{t.perMonth}</span>
                  </div>
                  <div className="text-muted" style={{ fontSize: "0.85rem", marginBottom: "1rem" }}>
                    {billing === "yearly" ? t.billedYearly(tier.yearly) : t.billedMonthly}
                  </div>
                  <div style={{ fontWeight: 600, marginBottom: "0.2rem" }}>{t.researches(tier.researches)}</div>
                  <div className="text-muted" style={{ fontSize: "0.88rem", marginBottom: "1rem" }}>
                    {t.perResearch(fmt(price / tier.researches))}
                  </div>
                  <ul className="pricing-features" style={{ listStyle: "none", paddingLeft: 0, fontSize: "0.92rem", flexGrow: 1 }}>
                    {t.included.map((x) => (
                      <li key={x} style={{ marginBottom: "0.4rem", display: "flex", gap: "0.45rem" }}>
                        <span aria-hidden="true" style={{ color: "#16a34a", fontWeight: 700 }}>✓</span>
                        <span>{x}</span>
                      </li>
                    ))}
                    {FEATURES.map((f) => {
                      const on = f.tiers.includes(tier.id);
                      return (
                        <li
                          key={f.en}
                          className={on ? "feature-on" : "feature-off"}
                          style={{ marginBottom: "0.4rem", display: "flex", gap: "0.45rem", color: on ? undefined : "#9aa5b1" }}
                        >
                          <span aria-hidden="true" style={{ color: on ? "#16a34a" : "#c0c8d0", fontWeight: 700 }}>{on ? "✓" : "—"}</span>
                          <span>
                            {f[locale]}
                            {!on && <span className="visually-hidden">{locale === "ru" ? " (не входит)" : " (not included)"}</span>}
                          </span>
                        </li>
                      );
                    })}
                    <li className="feature-on" style={{ marginBottom: "0.4rem", display: "flex", gap: "0.45rem" }}>
                      <span aria-hidden="true" style={{ color: "#16a34a", fontWeight: 700 }}>✓</span>
                      <span>{SUPPORT[tier.id][locale]}</span>
                    </li>
                  </ul>
                  <button
                    type="button"
                    className="pricing-choose"
                    onClick={() => open(tier.id, price)}
                    style={{
                      marginTop: "0.5rem",
                      width: "100%",
                      border: tier.recommended ? "none" : "2px solid #0785f6",
                      borderRadius: "8px",
                      padding: "0.7rem",
                      fontWeight: 600,
                      backgroundColor: tier.recommended ? "#0785f6" : "#fff",
                      color: tier.recommended ? "#fff" : "#0785f6",
                      cursor: "pointer",
                    }}
                  >
                    {t.choose(name)}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-center mt-5">
          {t.consulting}{" "}
          <Link href={locale === "ru" ? "/ru/products" : "/products"} style={{ color: "#0785f6", fontWeight: 600 }}>
            {t.consultingLink} →
          </Link>
        </p>
      </main>

      <Modal show={chosen !== null} onHide={() => setChosen(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title>🎉 {t.modalTitle}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {status === "done" ? (
            <p className="pricing-done" style={{ color: "#0683f5", fontWeight: 600, marginBottom: 0 }}>✓ {t.done}</p>
          ) : (
            <form onSubmit={submit} noValidate>
              <p>{t.modalText}</p>
              <input
                type="email"
                className="form-control mb-2"
                value={email}
                onChange={(e) => { setEmail(e.target.value); if (status === "invalid") setStatus("idle"); }}
                placeholder={t.emailPlaceholder}
                autoComplete="email"
              />
              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={status === "sending"}
              >
                {status === "sending" ? "…" : t.send}
              </button>
              {status === "invalid" && <p role="alert" className="text-danger mt-2 mb-0" style={{ fontSize: "0.9rem" }}>{t.invalidEmail}</p>}
              {status === "error" && <p role="alert" className="text-danger mt-2 mb-0" style={{ fontSize: "0.9rem" }}>{CONTACT_FAIL[locale]}</p>}
              <p className="text-muted mt-2 mb-0" style={{ fontSize: "0.75rem" }}>
                {t.consent}{" "}
                <Link href={locale === "ru" ? "/ru/privacy" : "/privacy"} style={{ color: "#94a3b8" }}>{t.privacy}</Link>
              </p>
            </form>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}
