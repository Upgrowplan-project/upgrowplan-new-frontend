"use client";

import Link from "next/link";
import Header from "../../components/Header";
import { pageFaqs } from "@/lib/seo/jsonld";

const FONT = '"Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif';

// [21.12 · владелец «вариант А»] один источник вопросов с разметкой FAQPage (lib/seo/jsonld.ts → pageFaqs.whyUpgrowplan)
const faqs = pageFaqs.whyUpgrowplan.ru.map(({ question, answer }) => ({ q: question, a: answer }));

const comparisonRows = [
  { feature: "Реальные цены конкурентов со страницей, откуда они взяты", upgrow: true, chatgpt: "частично", template: false, consultant: true },
  { feature: "Объём рынка с источником, годом, методом и диапазоном", upgrow: true, chatgpt: "частично", template: false, consultant: "зависит" },
  { feature: "Цифры считает код, а не пишет модель", upgrow: true, chatgpt: false, template: "ваши формулы", consultant: true },
  { feature: "Слабые доказательства отмечены, вердикт ограничен (агент-скептик)", upgrow: true, chatgpt: false, template: false, consultant: "частично" },
  { feature: "Бизнес-план по структуре ЮНИДО / ЕБРР", upgrow: "консалтинг сейчас; PlanMaster в разработке", chatgpt: false, template: false, consultant: "зависит" },
  { feature: "Время готовности", upgrow: "8–15 мин (исследование рынка)", chatgpt: "минуты", template: "самостоятельно", consultant: "дни–недели" },
  { feature: "Стоимость", upgrow: "бесплатно в бете", chatgpt: "бесплатно / платные тарифы", template: "бесплатно", consultant: "за проект" },
];

const reasons = [
  {
    icon: "🔍",
    title: "Сначала данные, потом текст",
    text: "Конкуренты и отзывы — из Google Maps, цены — с площадок доставки и собственных сайтов конкурентов, объём рынка — из опубликованных отчётов и статистики. Цифры берутся со страниц, найденных в момент запроса, а не из памяти модели.",
  },
  {
    icon: "🧮",
    title: "Цифры считает код",
    text: "Средний чек и объём рынка (TAM, SAM, SOM), а в PlanMaster — и финансовая модель, считаются детерминированными скриптами на Python. В средний чек идут только цены названных конкурентов.",
  },
  {
    icon: "🕵️",
    title: "Скептик, а не болельщик",
    text: "Агент-скептик отмечает слабые доказательства и ограничивает вердикт. В нашем примере «Берлин, пицца» вердикт — «условный запуск (пилот)»: число клиентов смоделировано, а не указано, поэтому отчёт просит пилот до вложений.",
  },
  {
    icon: "🏦",
    title: "Сделано человеком, который читал планы в банке",
    text: "Основатель 10 лет проверял бизнес-планы как кредитный специалист банка, затем написал 230+ планов для клиентов в 15 странах. Планы эксперта и PlanMaster строятся по структуре ЮНИДО / ЕБРР, которую ждут банки и фонды.",
  },
];

function CheckIcon() {
  return <span style={{ color: "#16a34a", fontWeight: 700 }}>✓</span>;
}
function CrossIcon() {
  return <span style={{ color: "#dc2626" }}>✗</span>;
}
function CellVal({ val }: { val: boolean | string }) {
  if (val === true) return <CheckIcon />;
  if (val === false) return <CrossIcon />;
  return <span style={{ color: "#64748b", fontSize: "0.88rem" }}>{val}</span>;
}

export default function WhyUpgrowplanRu() {
  return (
    <div style={{ fontFamily: FONT, color: "#171717" }}>
      <Header />
      <main>

        {/* Hero */}
        <section style={{ background: "#d9ebf5", padding: "4rem 1rem 3.5rem" }}>
          <div style={{ maxWidth: 820, margin: "0 auto", textAlign: "center" }}>
            <div style={{ display: "inline-block", background: "#1e6078", color: "#fff", borderRadius: 20, padding: "0.3rem 1rem", fontSize: "0.85rem", fontWeight: 600, marginBottom: "1.25rem", letterSpacing: "0.05em" }}>
              СРАВНЕНИЕ
            </div>
            <h1 style={{ fontSize: "clamp(2.4rem, 4vw, 3.8rem)", fontWeight: 700, color: "#1e6078", lineHeight: 1.15, marginBottom: "1.25rem" }}>
              Почему Upgrowplan, а не ChatGPT или консультант?
            </h1>
            <p style={{ fontSize: "1.1rem", color: "#171717", maxWidth: 640, margin: "0 auto 2rem", lineHeight: 1.65 }}>
              ИИ-отчёт хорош ровно настолько, насколько надёжны доказательства за ним. Вот что Upgrowplan делает иначе — и, честно, что хорошо умеют ChatGPT, шаблоны и консультанты.
            </p>
          </div>
        </section>

        {/* 4 reasons */}
        <section style={{ padding: "3.5rem 1rem", background: "#ffffff" }}>
          <div style={{ maxWidth: 900, margin: "0 auto" }}>
            <h2 style={{ fontSize: "clamp(1.7rem, 2.4vw, 2.3rem)", fontWeight: 700, color: "#01346e", marginBottom: "2.5rem", textAlign: "center" }}>
              4 отличия, которые важны
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "1.4rem" }}>
              {reasons.map((r) => (
                <div key={r.title} style={{ background: "#f7fbff", borderRadius: 14, padding: "1.5rem", border: "1px solid #d9ebf5" }}>
                  <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>{r.icon}</div>
                  <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "#01346e", marginBottom: "0.5rem" }}>{r.title}</h3>
                  <p style={{ fontSize: "0.93rem", color: "#171717", lineHeight: 1.65, margin: 0 }}>{r.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Comparison table */}
        <section style={{ padding: "3.5rem 1rem", background: "#f7fbff" }}>
          <div style={{ maxWidth: 900, margin: "0 auto" }}>
            <h2 style={{ fontSize: "clamp(1.7rem, 2.4vw, 2.3rem)", fontWeight: 700, color: "#01346e", marginBottom: "2rem", textAlign: "center" }}>
              Сравнительная таблица
            </h2>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.93rem", fontFamily: FONT }}>
                <thead>
                  <tr style={{ background: "#01346e", color: "#fff" }}>
                    <th style={{ padding: "0.85rem 1rem", textAlign: "left", fontWeight: 600 }}>Параметр</th>
                    <th style={{ padding: "0.85rem 1rem", textAlign: "center", fontWeight: 700, color: "#7dd3fc" }}>Upgrowplan</th>
                    <th style={{ padding: "0.85rem 1rem", textAlign: "center", fontWeight: 600 }}>ChatGPT</th>
                    <th style={{ padding: "0.85rem 1rem", textAlign: "center", fontWeight: 600 }}>Шаблон</th>
                    <th style={{ padding: "0.85rem 1rem", textAlign: "center", fontWeight: 600 }}>Консультант</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map((row, i) => (
                    <tr key={row.feature} style={{ background: i % 2 === 0 ? "#ffffff" : "#f7fbff" }}>
                      <td style={{ padding: "0.75rem 1rem", fontWeight: 600, color: "#01346e" }}>{row.feature}</td>
                      <td style={{ padding: "0.75rem 1rem", textAlign: "center", background: "rgba(7,133,246,0.06)" }}><CellVal val={row.upgrow} /></td>
                      <td style={{ padding: "0.75rem 1rem", textAlign: "center" }}><CellVal val={row.chatgpt} /></td>
                      <td style={{ padding: "0.75rem 1rem", textAlign: "center" }}><CellVal val={row.template} /></td>
                      <td style={{ padding: "0.75rem 1rem", textAlign: "center" }}><CellVal val={row.consultant} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section style={{ padding: "3.5rem 1rem", background: "#ffffff" }}>
          <div style={{ maxWidth: 820, margin: "0 auto" }}>
            <h2 style={{ fontSize: "clamp(1.7rem, 2.4vw, 2.3rem)", fontWeight: 700, color: "#01346e", marginBottom: "2rem", textAlign: "center" }}>
              Часто задаваемые вопросы
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {faqs.map((faq) => (
                <div key={faq.q} style={{ border: "1px solid #d9ebf5", borderRadius: 10, padding: "1.2rem 1.5rem" }}>
                  <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "#01346e", marginBottom: "0.5rem" }}>{faq.q}</h3>
                  <p style={{ fontSize: "0.95rem", color: "#171717", lineHeight: 1.65, margin: 0 }}>{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section style={{ background: "#01346e", padding: "3.5rem 1rem", textAlign: "center" }}>
          <div style={{ maxWidth: 640, margin: "0 auto" }}>
            <h2 style={{ fontSize: "clamp(1.7rem, 2.4vw, 2.3rem)", fontWeight: 700, color: "#ffffff", marginBottom: "1rem" }}>
              Убедитесь сами
            </h2>
            <p style={{ fontSize: "1.1rem", color: "#d9ebf5", marginBottom: "2rem", lineHeight: 1.65 }}>
              Откройте пример отчёта MarketSense и сравните с тем, что ChatGPT даёт на тот же вопрос: можно ли открыть страницу за каждой цифрой.
            </p>
            <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/ru/solutions/marketResearch/descriptionPage#sample-report" style={{ background: "transparent", color: "#d9ebf5", padding: "0.85rem 2rem", borderRadius: 8, textDecoration: "none", fontWeight: 600, fontSize: "1rem", border: "2px solid rgba(217,235,245,0.4)" }}>
                Посмотреть пример отчёта
              </Link>
            </div>
          </div>
        </section>

      </main>
      {/* [24.12.2026] the footer comes from app/layout.tsx — a second one here was rendered twice */}
    </div>
  );
}
