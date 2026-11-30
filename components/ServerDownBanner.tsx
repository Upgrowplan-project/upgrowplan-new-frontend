"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { PLANNED_MAINTENANCE } from "@/lib/backendStatus";

// [30.11] two texts: planned maintenance (PLANNED_MAINTENANCE — the server move) and an unexpected outage
// (a page saw the backend down — no promised date: the old «back online September 1st» outlived its maintenance).
const MESSAGES = {
  en: {
    planned: {
      title: "Server maintenance: we are moving our servers",
      body: "Sign-in, your account, market research, the financial model and the request forms are temporarily unavailable. We expect everything back on December 1–2. The site and the blog work as usual. Questions: info@upgrowplan.com",
    },
    outage: {
      title: "Server maintenance in progress",
      body: "Our backend services are temporarily unavailable. The site and blog work as usual. Please try again a little later.",
    },
    dismiss: "Got it",
  },
  ru: {
    planned: {
      title: "Технические работы: переносим серверы",
      body: "Вход, личный кабинет, исследование рынка, финансовая модель и формы заявок временно не работают. Ожидаем, что всё заработает 1–2 декабря. Сайт и блог работают как обычно. Вопросы: info@upgrowplan.com",
    },
    outage: {
      title: "Технические работы на сервере",
      body: "Серверные сервисы временно недоступны. Сайт и блог работают в обычном режиме. Попробуйте, пожалуйста, чуть позже.",
    },
    dismiss: "Понятно",
  },
};

export default function ServerDownBanner() {
  const [visible, setVisible] = useState(PLANNED_MAINTENANCE);
  const pathname = usePathname();
  const locale = pathname?.startsWith("/ru") ? "ru" : "en";
  const t = MESSAGES[locale];
  const m = PLANNED_MAINTENANCE ? t.planned : t.outage;

  useEffect(() => {
    const handler = () => setVisible(true);
    window.addEventListener("backend-unavailable", handler);
    return () => window.removeEventListener("backend-unavailable", handler);
  }, []);

  if (!visible) return null;

  return (
    <div
      role="alert"
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        background: "#1e3a4f",
        color: "#fff",
        padding: "12px 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        boxShadow: "0 -2px 12px rgba(0,0,0,0.25)",
        fontSize: 14,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 18 }}>🔧</span>
        <div>
          <strong>{m.title}.</strong>{" "}
          <span style={{ opacity: 0.85 }}>{m.body}</span>
        </div>
      </div>
      <button
        onClick={() => setVisible(false)}
        style={{
          background: "transparent",
          border: "1px solid rgba(255,255,255,0.4)",
          color: "#fff",
          borderRadius: 6,
          padding: "4px 14px",
          cursor: "pointer",
          whiteSpace: "nowrap",
          fontSize: 13,
        }}
      >
        {t.dismiss}
      </button>
    </div>
  );
}
