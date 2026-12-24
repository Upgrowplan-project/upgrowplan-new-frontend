"use client";

import { useState } from "react";

// [24.12.2026 · owner «консалтинг — ок (2 + 1), и все верно»; then «уберем 30 минут и бесплатно — на эту работу не хватит
// пол часа, и это стоит денег» → chose «платный экспресс-разбор + бесплатная оценка» (price from the Pure Analyze card, $50)]
// Top of /products: (2) the paid express review as the main action + a free estimate of the task, (1) a 6-question self-check
// "your plan through a bank's eyes" (from the article how-a-bank-reads-a-business-plan) that leads to the same form.
// Both open the page's existing contact modal (onRequest) — no new data path.

type Locale = "en" | "ru";

const T = {
  en: {
    offerKicker: "Express review · from $50 · 1–2 days",
    offerTitle: "I'll read your business plan the way a bank will",
    offerLead:
      "For 10 years I assessed business plans as a credit officer at Sberbank. Send me your plan — in 1–2 days you get a written review:",
    offerPoints: [
      "where the plan doesn't add up in money terms",
      "which questions a bank or investor will ask — and how to answer them",
      "what to fix first",
    ],
    offerCta: "Order an express review",
    offerMessage: "Express review of my business plan (from $50)",
    estimateText: "Not sure what you need? Describe the task — I'll estimate the scope, timeline and price for free.",
    estimateCta: "Get a free estimate",
    estimateMessage: "Free estimate: scope, timeline and price for my task",
    offerNote: "Your plan and ideas stay confidential — no one but me sees them.",
    checkTitle: "Check your plan in 2 minutes: 6 questions a bank will ask",
    checkLead: "Tick what is already true for your plan.",
    questions: [
      "You know whether you need a loan at all — or whether own profit, a grant, a partner or leasing is cheaper for your growth.",
      "You have decided what you are ready to pledge as collateral — and what you are not.",
      "Cash flow covers the loan payments with a margin — in the pessimistic scenario too, not only the base one.",
      "Revenue is built on competitors' real prices and demand, not on \"market averages\".",
      "The plan has a section about you as the project initiator: experience and your own contribution.",
      "Every key number in the plan has a source you could show to the bank.",
    ],
    score: (n: number) => `${n} of 6`,
    verdictHigh: "The plan is ready for a talk with the bank. A second look before you apply is still cheaper than a refusal.",
    verdictMid: "There are weak spots a credit officer will notice. Let's go through them before the bank does.",
    verdictLow: "It's worth reworking the plan before going to the bank — the gaps above are the usual reasons for a refusal.",
    checkCta: "Review these gaps with an expert",
    checkMessage: (missing: string[]) =>
      missing.length
        ? `Express review. Self-check: these points are not covered yet:\n- ${missing.join("\n- ")}`
        : "Express review. Self-check: all 6 points covered — I'd like a second look before applying.",
  },
  ru: {
    offerKicker: "Экспресс-разбор · от $50 · 1–2 дня",
    offerTitle: "Прочитаю ваш бизнес-план так, как его прочитает банк",
    offerLead:
      "10 лет я оценивал бизнес-планы кредитным специалистом в Сбербанке. Пришлите план — за 1–2 дня вы получите письменный разбор:",
    offerPoints: [
      "где план не сходится по деньгам",
      "какие вопросы задаст банк или инвестор — и как на них ответить",
      "что исправить в первую очередь",
    ],
    offerCta: "Заказать экспресс-разбор",
    offerMessage: "Экспресс-разбор моего бизнес-плана (от $50)",
    estimateText: "Не знаете, что именно нужно? Опишите задачу — бесплатно оценю объём, сроки и цену.",
    estimateCta: "Получить бесплатную оценку",
    estimateMessage: "Бесплатная оценка: объём, сроки и цена моей задачи",
    offerNote: "Ваш план и идеи конфиденциальны — их не увидит никто, кроме меня.",
    checkTitle: "Проверьте план за 2 минуты: 6 вопросов, которые задаст банк",
    checkLead: "Отметьте то, что в вашем плане уже есть.",
    questions: [
      "Вы знаете, нужен ли кредит вообще, — или для роста дешевле своя прибыль, грант, партнёр или лизинг.",
      "Вы решили, что готовы отдать в залог, — и что нет.",
      "Денежный поток покрывает платежи по кредиту с запасом — и в пессимистичном сценарии, а не только в базовом.",
      "Выручка построена на реальных ценах конкурентов и спросе, а не на «средних по рынку».",
      "В плане есть раздел о вас как инициаторе проекта: опыт и ваша доля вложений.",
      "У каждой ключевой цифры плана есть источник, который можно показать банку.",
    ],
    score: (n: number) => `${n} из 6`,
    verdictHigh: "План готов к разговору с банком. Взгляд со стороны до подачи заявки всё равно дешевле отказа.",
    verdictMid: "Есть слабые места, которые заметит кредитный специалист. Разберём их раньше, чем банк.",
    verdictLow: "До похода в банк план стоит доработать — пробелы выше и есть частые причины отказа.",
    checkCta: "Разобрать пробелы с экспертом",
    checkMessage: (missing: string[]) =>
      missing.length
        ? `Экспресс-разбор. Самопроверка: в плане пока нет:\n- ${missing.join("\n- ")}`
        : "Экспресс-разбор. Самопроверка: все 6 пунктов есть — хочу взгляд со стороны до подачи заявки.",
  },
};

export default function ConsultingIntro({
  locale,
  onRequest,
}: {
  locale: Locale;
  onRequest: (title: string, message: string) => void;
}) {
  const t = T[locale];
  const [checked, setChecked] = useState<boolean[]>(() => t.questions.map(() => false));
  const [touched, setTouched] = useState(false);
  const n = checked.filter(Boolean).length;
  const verdict = n === 6 ? t.verdictHigh : n >= 3 ? t.verdictMid : t.verdictLow;
  const missing = t.questions.filter((_, i) => !checked[i]);

  const card = { backgroundColor: "#fff", borderRadius: "12px", padding: "1.5rem", height: "100%" } as const;
  const button = {
    backgroundColor: "#0785f6",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    padding: "0.7rem 1.4rem",
    fontWeight: 600,
    cursor: "pointer",
  } as const;

  return (
    <section className="row g-4 mb-5" aria-label={t.offerTitle}>
      <div className="col-12 col-lg-5">
        <div style={{ ...card, border: "2px solid #0785f6" }}>
          <div style={{ color: "#0785f6", fontWeight: 600, fontSize: "0.9rem", marginBottom: "0.4rem" }}>
            {t.offerKicker}
          </div>
          <h2 style={{ color: "#1e6078", fontSize: "1.45rem", marginBottom: "0.75rem" }}>{t.offerTitle}</h2>
          <p style={{ marginBottom: "0.5rem" }}>{t.offerLead}</p>
          <ul style={{ paddingLeft: "1.2rem", marginBottom: "1.2rem" }}>
            {t.offerPoints.map((pt) => (
              <li key={pt} style={{ marginBottom: "0.3rem" }}>{pt}</li>
            ))}
          </ul>
          <button type="button" style={button} onClick={() => onRequest(t.offerCta, t.offerMessage)}>
            {t.offerCta}
          </button>
          <p style={{ marginTop: "1rem", marginBottom: "0.3rem" }}>{t.estimateText}</p>
          <button
            type="button"
            className="consulting-estimate"
            onClick={() => onRequest(t.estimateCta, t.estimateMessage)}
            style={{ background: "none", border: "none", padding: 0, color: "#0785f6", fontWeight: 600, textDecoration: "underline", cursor: "pointer" }}
          >
            {t.estimateCta}
          </button>
          <p className="text-muted mt-3 mb-0" style={{ fontSize: "0.88rem" }}>{t.offerNote}</p>
        </div>
      </div>

      <div className="col-12 col-lg-7">
        <div style={card}>
          <h2 style={{ color: "#1e6078", fontSize: "1.25rem", marginBottom: "0.4rem" }}>{t.checkTitle}</h2>
          <p className="text-muted" style={{ marginBottom: "0.8rem" }}>{t.checkLead}</p>
          {t.questions.map((q, i) => (
            <label
              key={q}
              style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start", marginBottom: "0.55rem", cursor: "pointer" }}
            >
              <input
                type="checkbox"
                checked={checked[i]}
                onChange={(e) => {
                  setTouched(true);
                  setChecked((prev) => prev.map((v, j) => (j === i ? e.target.checked : v)));
                }}
                style={{ marginTop: "0.3rem", width: "18px", height: "18px", flexShrink: 0 }}
              />
              <span>{q}</span>
            </label>
          ))}
          {touched && (
            <div
              className="consulting-check-result"
              style={{ marginTop: "1rem", padding: "0.9rem 1rem", borderRadius: "8px", backgroundColor: "#eef6fd" }}
            >
              <strong style={{ color: "#1e6078" }}>{t.score(n)}.</strong> {verdict}
              <div className="mt-2">
                <button
                  type="button"
                  style={{ ...button, padding: "0.5rem 1.1rem" }}
                  onClick={() => onRequest(t.checkCta, t.checkMessage(missing))}
                >
                  {t.checkCta}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
