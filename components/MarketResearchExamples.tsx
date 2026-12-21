// [05.12.2026 · owner: «примеры исследований — на странице сервиса»] Real MarketSense AI examples on the service
// page (EN + RU from one list). Numbers are copied from the articles themselves — change them there first.
type Locale = "en" | "ru";

type Example = {
  slug?: string; // no slug — the card has no full write-up yet and is not a link
  anchor?: string;
  date: { en: string; ru: string };
  title: { en: string; ru: string };
  facts: { en: string[]; ru: string[] };
};

export const MARKET_RESEARCH_EXAMPLES: Example[] = [
  // [21.12 · owner «Берлин Пицца»] sample report: run res_18eba10f0132 (10.12.2026), a test case by the team — not a client.
  // Figures from the run's report (generated_reports/res_18eba10f0132_report.docx), checked against its run text.
  {
    anchor: "sample-report",
    date: { en: "December 2026 · sample report", ru: "декабрь 2026 · пример отчёта" },
    title: { en: "Pizza delivery in Berlin", ru: "Доставка пиццы в Берлине" },
    facts: {
      en: [
        "A test case set up by our team, not a client report",
        "13 direct competitors on Google Maps, rated 4.5–4.9, with real reviews",
        "Pizza prices from 14 sellers (delivery platform and own websites): €4–32, median €15 — each with its page",
        "What customers complain about: long waits, disorganised service, quality below expectations",
        "Verdict: conditional launch (pilot) — the customer count was modelled, not given",
      ],
      ru: [
        "Тестовый кейс нашей команды, а не отчёт клиента",
        "13 прямых конкурентов в Google Maps, рейтинг 4,5–4,9, с реальными отзывами",
        "Цены на пиццу у 14 продавцов (площадка доставки и свои сайты): 4–32 €, медиана 15 € — у каждой цены своя страница",
        "На что жалуются клиенты: долгое ожидание, неорганизованный сервис, качество ниже ожиданий",
        "Вердикт: условный запуск (пилот) — число клиентов смоделировано, а не указано",
      ],
    },
  },
  {
    slug: "opening-coffee-shop-milan-2026-competition",
    date: { en: "July 2026", ru: "июль 2026" },
    title: { en: "Coffee shop in Milan", ru: "Кофейня в Милане" },
    facts: {
      en: [
        "10 direct competitors, 19 to 2,882 Google Maps reviews",
        "Neighbourhood espresso €1–1.50 vs €9–11 at airport outlets",
        "Bottom-up SOM ≈ €35–50K a year; SAM ≈ €553K; TAM ≈ €11.1M (estimate)",
      ],
      ru: [
        "10 прямых конкурентов, от 19 до 2 882 отзывов в Google Maps",
        "Эспрессо в районе €1–1,50 против €9–11 в аэропортах",
        "SOM снизу вверх ≈ €35–50 тыс. в год; SAM ≈ €553 тыс.; TAM ≈ €11,1 млн (оценка)",
      ],
    },
  },
  {
    slug: "online-english-school-market-2026-competitor-analysis",
    date: { en: "August 2026", ru: "август 2026" },
    title: { en: "Online English school", ru: "Онлайн-школа английского" },
    facts: {
      en: ["21 competitors mapped", "Verified prices from $20 to $899 a month", "Digital English-learning market: $16B in 2026"],
      ru: ["21 конкурент", "Проверенные цены от $20 до $899 в месяц", "Рынок цифрового обучения английскому: $16 млрд в 2026"],
    },
  },
  {
    slug: "ai-business-plan-generator-market-research-2026",
    date: { en: "September 2026", ru: "сентябрь 2026" },
    title: { en: "AI business plan generators", ru: "ИИ-генераторы бизнес-планов" },
    facts: {
      en: ["18 direct competitors", "One-time prices from $11.58 to $149, median $79", "First-year SOM of $79K assumes 1,000 buyers"],
      ru: ["18 прямых конкурентов", "Разовые цены от $11,58 до $149, медиана $79", "SOM первого года $79 тыс. — при 1 000 покупателей"],
    },
  },
];

const UI = {
  en: {
    h2: "Market research examples made with MarketSense AI",
    lead: "What the service produces, on real markets: competitors with prices checked on their own websites and maps, market size with its source and method, and the sources behind every number. All examples are test cases run by our team, not client reports — client data and ideas are confidential: they are never published or shown to other users.",
    read: "Read the full example →",
  },
  ru: {
    h2: "Примеры исследований рынка, сделанных MarketSense AI",
    lead: "Что выдаёт сервис на реальных рынках: конкуренты с ценами, проверенными на их сайтах и картах, объём рынка с источником и методом, и источники каждой цифры. Все примеры — тестовые кейсы нашей команды, а не отчёты клиентов: данные и идеи клиентов конфиденциальны: они никогда не публикуются и не показываются другим пользователям.",
    read: "Читать пример целиком →",
  },
};

export default function MarketResearchExamples({ locale }: { locale: Locale }) {
  const t = UI[locale];
  const prefix = locale === "ru" ? "/ru/blog/" : "/blog/";
  return (
    <section className="py-5 px-3" id="examples" style={{ borderBottom: "1px solid #e5e7eb" }}>
      <div className="container">
        <h2 className="fw-bold mb-2" style={{ color: "#0f172a", fontSize: "1.45rem" }}>
          {t.h2}
        </h2>
        <p className="mb-4" style={{ color: "#475569", fontSize: "0.95rem", maxWidth: 720, lineHeight: 1.6 }}>
          {t.lead}
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1rem" }}>
          {MARKET_RESEARCH_EXAMPLES.map((ex) => (
            <a
              key={ex.slug ?? ex.anchor}
              id={ex.anchor}
              href={ex.slug ? prefix + ex.slug : undefined}
              style={{
                scrollMarginTop: "90px",
                display: "block",
                background: "#ffffff",
                border: "1px solid rgba(6,131,245,0.15)",
                borderRadius: "0.75rem",
                padding: "1.25rem 1.5rem",
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                textDecoration: "none",
                color: "inherit",
              }}
            >
              <div style={{ fontSize: "0.8rem", color: "#64748b", marginBottom: "0.35rem" }}>{ex.date[locale]}</div>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0f172a", margin: "0 0 0.6rem" }}>
                {ex.title[locale]}
              </h3>
              <ul style={{ margin: "0 0 0.8rem", paddingLeft: "1.1rem", color: "#475569", fontSize: "0.9rem", lineHeight: 1.55 }}>
                {ex.facts[locale].map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              {ex.slug && <span style={{ color: "#0683f5", fontWeight: 600, fontSize: "0.9rem" }}>{t.read}</span>}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
