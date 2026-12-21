import type { Metadata } from "next";
import { buildMetadata, pageMeta } from "@/lib/seo/metadata";
import { aboutPageSchema, aboutFaqSchema, breadcrumbSchema, breadcrumbs } from "@/lib/seo/jsonld";
import { JsonLd } from "@/components/JsonLd";
import Header from "@/components/Header";
import AboutPageEn from "../../about/page.en";
import AboutPageRu from "../../about/page.ru";

type Params = { params: { locale: string } };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const locale = params.locale === "ru" ? "ru" : "en";
  const meta = pageMeta.about;
  const path = locale === "ru" ? meta.ruPath : meta.enPath;
  return buildMetadata({ locale, path, ...meta });
}

export default function AboutLocalePage({ params }: Params) {
  const locale = params.locale === "ru" ? "ru" : "en";
  const isRu = locale === "ru";

  return (
    <>
      <JsonLd
        data={[
          aboutPageSchema(locale),
          aboutFaqSchema(locale),
          breadcrumbSchema(breadcrumbs.about(locale)),
        ]}
      />

      <Header />

      <div style={{ backgroundColor: "#f8f9fa" }}>

        {/* ── Hero ── */}
        <section style={{
          padding: "5rem 0 3rem",
          background: `
            radial-gradient(1200px 600px at 10% 10%, rgba(7, 133, 246, 0.12), transparent 60%),
            linear-gradient(120deg, rgba(30, 96, 120, 0.06), rgba(7, 133, 246, 0.02))
          `,
        }}>
          <div className="container" style={{ textAlign: "center" }}>
            <p style={{
              fontSize: "0.85rem",
              textTransform: "uppercase",
              letterSpacing: "0.12em",
              color: "#1e6078",
              fontWeight: 600,
              marginBottom: "0.75rem",
            }}>
              {isRu ? "О платформе" : "About the platform"}
            </p>
            <h1 style={{
              color: "#1e6078",
              fontSize: "clamp(2.4rem, 4vw, 3.8rem)",
              fontWeight: 700,
              lineHeight: 1.15,
              maxWidth: "760px",
              margin: "0 auto 1rem",
            }}>
              {isRu ? (
                <>Upgrowplan — бизнес-планирование<br /><span style={{ color: "#0683f5" }}>на живых данных рынка</span></>
              ) : (
                <>Upgrowplan — AI business planning<br /><span style={{ color: "#0683f5" }}>on live market data</span></>
              )}
            </h1>
            <p style={{
              fontSize: "1.1rem",
              lineHeight: 1.75,
              color: "#171717",
              maxWidth: "620px",
              margin: "0 auto 1.25rem",
            }}>
              {isRu
                ? <><strong>Upgrowplan</strong> — ИИ-платформа бизнес-планирования. Вместо типовых шаблонов она собирает живые данные о рынке и конкурентах, считает финансовую модель детерминированным кодом на Python и проверяет допущения встроенным агентом-скептиком. Первый модуль — исследование рынка MarketSense AI — доступен в бесплатной бета-версии по приглашению; полный планировщик PlanMaster в разработке. Основана в 2024 году в Хайфе (Израиль) как проект одного основателя — Дениса Налетова — без внешних инвестиций.</>
                : <><strong>Upgrowplan</strong> is an AI business planning platform. Instead of generic templates, it collects live market and competitor data, runs the financial math in deterministic Python, and stress-tests assumptions with a built-in Skeptic Agent. Its first module, MarketSense AI market research, is in free beta by invitation; the full planner, PlanMaster, is in development. Founded in 2024 in Haifa, Israel, as a bootstrapped solo-founder project by Denis Naletov.</>
              }
            </p>
            <p style={{
              fontSize: "1rem",
              lineHeight: 1.75,
              color: "#334155",
              maxWidth: "620px",
              margin: "0 auto 2rem",
            }}>
              {isRu
                ? <>Доступно сейчас: <strong>MarketSense AI</strong> (бесплатная бета), <strong>FinPilot Free</strong>, <strong>Relocation Service Free</strong>, услуги эксперта. В разработке: <strong>PlanMaster AI</strong>, <strong>Business Pulse</strong>. Временно недоступен: <strong>Synth Focus Lab</strong>.</>
                : <>Available now: <strong>MarketSense AI</strong> (free beta), <strong>FinPilot Free</strong>, <strong>Relocation Service Free</strong>, expert services. In development: <strong>PlanMaster AI</strong>, <strong>Business Pulse</strong>. Temporarily unavailable: <strong>Synth Focus Lab</strong>.</>
              }
            </p>
            {/* [21.11 · владелец «да»] нейросети путали upgrowplan.com с инвестиционной схемой (Gemini 18.11: «HYIP») —
                явное заявление о том, чем компания НЕ является */}
            <p style={{
              fontSize: "0.95rem",
              lineHeight: 1.7,
              color: "#475569",
              maxWidth: "620px",
              margin: "-1rem auto 2rem",
            }}>
              {isRu
                ? <>Upgrowplan — программное обеспечение для анализа рынка и бизнес-планирования (SaaS). Компания не предлагает инвестиций, вкладов, криптовалюты или доходности и не связана с инвестиционными схемами под похожими названиями.</>
                : <>Upgrowplan is software for market research and business planning (SaaS). It does not offer investments, deposits, cryptocurrency or financial returns, and is not affiliated with investment schemes using similar names.</>
              }
            </p>

            {/* Метрики / Metrics */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: "1rem",
              maxWidth: "620px",
              margin: "0 auto",
            }}>
              {(isRu
                ? [
                    { value: "230+", label: "бизнес-планов" },
                    { value: "15 стран", label: "рынков в планах" },
                    { value: "$2,45 млн+", label: "привлекли клиенты" },
                    { value: "10 лет", label: "проверял планы в банке" },
                  ]
                : [
                    { value: "230+", label: "business plans" },
                    { value: "15 countries", label: "markets planned" },
                    { value: "$2.45M+", label: "raised by clients" },
                    { value: "10 years", label: "reviewing plans at a bank" },
                  ]
              ).map(({ value, label }) => (
                <div key={label} style={{
                  background: "rgba(255,255,255,0.7)",
                  border: "1px solid rgba(6,131,245,0.2)",
                  borderRadius: "12px",
                  padding: "0.75rem 1rem",
                }}>
                  <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "#0683f5" }}>
                    {value}
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "#64748b", marginTop: "0.15rem" }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="container pb-2" style={{ paddingTop: "2rem" }}>

          {/* ── How the technology works ── */}
          <section style={{
            backgroundColor: "#fff",
            borderRadius: "12px",
            padding: "2rem",
            marginBottom: "1.5rem",
          }}>
            <h2 style={{ color: "#1e6078", marginBottom: "1.25rem" }}>
              {isRu ? "Как работает технология" : "How the technology works"}
            </h2>
            <p style={{ color: "#334155", marginBottom: "1rem" }}>
              {isRu
                ? <>Платформа построена по принципу <strong>RAG (Retrieval-Augmented Generation)</strong>: сначала данные находятся в открытых источниках, и только потом языковая модель работает с тем, что найдено.</>
                : <>The platform follows the <strong>RAG (Retrieval-Augmented Generation)</strong> principle: data is found in open sources first, and only then does the language model work with what was found.</>
              }
            </p>
            <ol style={{ color: "#334155", lineHeight: "1.9", paddingLeft: "1.25rem" }}>
              {isRu ? (
                <>
                  <li><strong>Сначала данные.</strong> Агент поиска собирает рынок в момент запроса: конкуренты и отзывы — из Google Maps, цены — с площадок доставки и сайтов конкурентов, объём рынка — из опубликованных отчётов и статистики. Цифры берутся со страниц, а не из памяти модели.</li>
                  <li><strong>Расчёты кодом.</strong> Средний чек, объём рынка (TAM, SAM, SOM), а в PlanMaster — и финансовая модель считаются детерминированными скриптами на Python, а не языковой моделью.</li>
                  <li><strong>Модель только разбирает найденное.</strong> Языковая модель отвечает на узкие вопросы о собранных данных (тот ли это рынок, что продаёт конкурент); решение принимает код. В средний чек идут только цены названных конкурентов.</li>
                  <li><strong>Агент-скептик.</strong> Перед выдачей отчёта Skeptic Agent отмечает слабые места: смоделированное число клиентов, широкий разброс цен, оценки без источника — и ограничивает вердикт, если доказательств мало.</li>
                </>
              ) : (
                <>
                  <li><strong>Data first.</strong> A search agent collects the market at the moment of the request: competitors and reviews from Google Maps, prices from delivery platforms and competitors' websites, market size from published reports and statistics. Figures come from pages, not from the model's memory.</li>
                  <li><strong>Calculations in code.</strong> The average check, market size (TAM, SAM, SOM) and — in PlanMaster — the financial model are calculated by deterministic Python scripts, not by a language model.</li>
                  <li><strong>The model only reads what was found.</strong> The language model answers narrow questions about the collected data (is this the same market, what does the competitor sell); the decision is made by code. Only prices of named competitors go into the average check.</li>
                  <li><strong>Skeptic Agent.</strong> Before the report is delivered, the Skeptic Agent marks weak spots — a modelled customer count, a wide price spread, estimates without a source — and limits the verdict when the evidence is thin.</li>
                </>
              )}
            </ol>
            <p style={{ color: "#334155", marginTop: "1rem", marginBottom: 0 }}>
              {isRu
                ? <>Бизнес-планы эксперта и генератор PlanMaster (в разработке) строятся по структуре <strong>ЮНИДО (UNIDO)</strong> и <strong>ЕБРР (EBRD)</strong> — фреймворкам, которые используют банки развития и международные инвесторы.</>
                : <>Expert business plans and the PlanMaster generator (in development) follow the <strong>UNIDO</strong> and <strong>EBRD</strong> structure — frameworks used by development banks and international investors.</>
              }
            </p>
          </section>

          {/* ── Comparison table ── */}
          <section style={{
            backgroundColor: "#fff",
            borderRadius: "12px",
            padding: "2rem",
            marginBottom: "1.5rem",
          }}>
            <h2 style={{ color: "#1e6078", marginBottom: "1.25rem" }}>
              {isRu
                ? "Чем Upgrowplan отличается от ChatGPT и других ИИ-инструментов"
                : "How Upgrowplan differs from ChatGPT and other AI tools"
              }
            </h2>
            <div className="table-responsive">
              <table className="table table-bordered" style={{ color: "#334155", fontSize: "0.95rem" }}>
                <thead style={{ backgroundColor: "#f0f7ff" }}>
                  <tr>
                    <th style={{ color: "#1e6078" }}>{isRu ? "Параметр" : "Parameter"}</th>
                    <th style={{ color: "#1e6078" }}>{isRu ? "ChatGPT / обычный ИИ" : "ChatGPT / generic AI"}</th>
                    <th style={{ color: "#1e6078" }}>Upgrowplan</th>
                  </tr>
                </thead>
                <tbody>
                  {(isRu ? [
                    ["Источник данных", "Память модели и веб-поиск; страница за цифрой видна не всегда", "Поиск в момент запроса; у каждой ключевой цифры — страница-источник"],
                    ["Цены конкурентов", "Могут быть средними по отрасли или из другого города", "Только цены названных конкурентов, со страницей, откуда они взяты"],
                    ["Объём рынка", "Одна цифра, часто без года и метода", "Источник, год, метод, диапазон и уверенность; оценки помечены"],
                    ["Расчёты", "Цифры пишет языковая модель", "Скрипты на Python с детерминированными формулами"],
                    ["Слабые места", "Модель редко говорит, что данных мало", "Агент-скептик отмечает их и ограничивает вердикт"],
                    ["Повторяемость", "Два запуска одного вопроса дают разные цифры", "Цифры — из собранных данных и формул; источники перечислены в отчёте"],
                    ["Время результата", "Минуты", "8–15 минут на исследование рынка; бизнес-план (PlanMaster) — в разработке"],
                  ] : [
                    ["Data source", "Model memory and web search; the page behind a figure is not always shown", "Search at the moment of request; every key figure has a source page"],
                    ["Competitor prices", "May be industry averages or from another city", "Only prices of named competitors, with the page they came from"],
                    ["Market size", "One figure, often without year or method", "Source, year, method, range and confidence; estimates labelled"],
                    ["Calculations", "Numbers are written by the language model", "Python scripts with deterministic formulas"],
                    ["Weak spots", "The model rarely says the data is thin", "The Skeptic Agent marks them and limits the verdict"],
                    ["Repeatability", "Two runs of the same question give different figures", "Figures come from collected data and formulas; sources are listed in the report"],
                    ["Time to result", "Minutes", "8–15 min for market research; business plan (PlanMaster) in development"],
                  ]).map(([param, generic, upgrow]) => (
                    <tr key={param}>
                      <td>{param}</td>
                      <td>{generic}</td>
                      <td>{upgrow}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

        </div>
      </div>

      {locale === "ru" ? <AboutPageRu /> : <AboutPageEn />}
    </>
  );
}
