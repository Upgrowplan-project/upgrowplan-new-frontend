"use client";

import { useState } from "react";
import { trackEvent } from "../lib/trackEvent";

// [24.12.2026 · owner «pricing — 2 + 1»] Option 2: right after the report, ask the person who has just seen its value
// two prices — a fair one and «too expensive» (the upper two of the four standard price questions).
// Free numbers, no preset buttons (presets anchor the answer). Sent as one event:
//   event_type "price_answer", event_name "fair=<n>;too_much=<n>;cur=USD;rid=<research id>"
// Independent of the rating panel above it: the rating, its form and its data are untouched.

type Locale = "en" | "ru";

const T = {
  en: {
    title: "One more question: what is a report like this worth to you?",
    lead: "There is no payment now — the beta is free. Your answer helps us set a fair price later.",
    fair: "A fair price for this report, $",
    tooMuch: "From what price it is too expensive for you, $",
    submit: "Send",
    thanks: "Thank you! Your answer has been saved.",
    invalid: "Enter at least a fair price (a number, 0 is fine).",
  },
  ru: {
    title: "Ещё один вопрос: сколько для вас стоит такой отчёт?",
    lead: "Сейчас платить не нужно — бета бесплатная. Ваш ответ поможет назначить честную цену потом.",
    fair: "Справедливая цена за такой отчёт, $",
    tooMuch: "С какой цены это для вас уже слишком дорого, $",
    submit: "Отправить",
    thanks: "Спасибо! Ответ сохранён.",
    invalid: "Укажите хотя бы справедливую цену (число, можно 0).",
  },
};

const toNumber = (v: string) => {
  const n = Number(v.replace(",", ".").trim());
  return v.trim() !== "" && Number.isFinite(n) && n >= 0 && n < 100000 ? Math.round(n * 100) / 100 : null;
};

export default function PriceQuestion({ locale, researchId }: { locale: Locale; researchId?: string | null }) {
  const t = T[locale];
  const [fair, setFair] = useState("");
  const [tooMuch, setTooMuch] = useState("");
  const [state, setState] = useState<"idle" | "invalid" | "sent">("idle");

  if (state === "sent") {
    return (
      <div className="price-question mt-4 p-3" style={{ backgroundColor: "#eef6fd", borderRadius: "12px" }}>
        {t.thanks}
      </div>
    );
  }

  const send = () => {
    const f = toNumber(fair);
    const m = toNumber(tooMuch);
    if (f === null) {
      setState("invalid");
      return;
    }
    trackEvent("price_answer", `fair=${f};too_much=${m ?? ""};cur=USD;rid=${(researchId || "").slice(0, 60)}`);
    setState("sent");
  };

  const input = { width: "120px" } as const;

  return (
    <div className="price-question mt-4 p-3 p-md-4" style={{ backgroundColor: "#fff", borderRadius: "12px", border: "1px solid #d7ecf6" }}>
      <h3 style={{ color: "#1e6078", fontSize: "1.15rem", marginBottom: "0.4rem" }}>{t.title}</h3>
      <p className="text-muted" style={{ marginBottom: "0.9rem" }}>{t.lead}</p>
      <div className="d-flex flex-wrap gap-3 align-items-end">
        <label className="d-flex flex-column" style={{ gap: "0.3rem" }}>
          <span style={{ fontSize: "0.92rem" }}>{t.fair}</span>
          <input
            className="form-control"
            inputMode="decimal"
            value={fair}
            onChange={(e) => { setFair(e.target.value); setState("idle"); }}
            style={input}
          />
        </label>
        <label className="d-flex flex-column" style={{ gap: "0.3rem" }}>
          <span style={{ fontSize: "0.92rem" }}>{t.tooMuch}</span>
          <input
            className="form-control"
            inputMode="decimal"
            value={tooMuch}
            onChange={(e) => setTooMuch(e.target.value)}
            style={input}
          />
        </label>
        <button
          type="button"
          onClick={send}
          style={{ backgroundColor: "#0785f6", color: "#fff", border: "none", borderRadius: "8px", padding: "0.5rem 1.2rem", fontWeight: 600 }}
        >
          {t.submit}
        </button>
      </div>
      {state === "invalid" && <div className="text-danger mt-2" style={{ fontSize: "0.9rem" }}>{t.invalid}</div>}
    </div>
  );
}
