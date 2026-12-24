"use client";

import { useState } from "react";
import { saveConsent } from "../lib/cookieConsent";

interface CookieSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  locale: "en" | "ru";
}

const translations = {
  en: {
    title: "Cookie Preferences",
    description: "Right now the site uses only one essential cookie (your language) and an anonymous page-view counter. Analytics and marketing cookies are not used; if we ever add them, they will run only with your permission here.",
    essential: "Essential Cookies",
    essentialDesc: "NEXT_LOCALE remembers your language for 1 year. Required for the site to work; cannot be disabled.",
    analytical: "Analytical Cookies",
    analyticalDesc: "Not used now: Google Analytics, Hotjar and Yandex Metrica are not connected. Your choice is saved for the future.",
    marketing: "Marketing Cookies",
    marketingDesc: "Not used now: we do not show ads or track you across other sites. Your choice is saved for the future.",
    savePreferences: "Save Preferences",
    acceptAll: "Accept All",
    rejectAll: "Reject All",
  },
  ru: {
    title: "Настройки Cookie",
    description: "Сейчас сайт использует одну обязательную cookie (язык сайта) и анонимный счётчик просмотров. Аналитические и рекламные cookie не используются; если мы их подключим, они заработают только с вашего разрешения здесь.",
    essential: "Обязательные Cookie",
    essentialDesc: "NEXT_LOCALE запоминает язык сайта на 1 год. Нужна для работы сайта, отключить нельзя.",
    analytical: "Аналитические Cookie",
    analyticalDesc: "Сейчас не используются: Яндекс.Метрика, Google Analytics и Hotjar не подключены. Ваш выбор сохранится на будущее.",
    marketing: "Маркетинговые Cookie",
    marketingDesc: "Сейчас не используются: мы не показываем рекламу и не следим за вами на других сайтах. Ваш выбор сохранится на будущее.",
    savePreferences: "Сохранить настройки",
    acceptAll: "Принять всё",
    rejectAll: "Отклонить всё",
  },
};

export default function CookieSettings({ isOpen, onClose, locale }: CookieSettingsProps) {
  const t = translations[locale];
  const [preferences, setPreferences] = useState({
    essential: true,
    analytical: false,
    marketing: false,
  });

  if (!isOpen) return null;

  const handleSave = () => {
    saveConsent({
      analytical: preferences.analytical,
      marketing: preferences.marketing,
    });
    onClose();
  };

  const handleAcceptAll = () => {
    saveConsent({
      analytical: true,
      marketing: true,
    });
    onClose();
  };

  const handleRejectAll = () => {
    saveConsent({
      analytical: false,
      marketing: false,
    });
    onClose();
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        zIndex: 10000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: "#ffffff",
          borderRadius: "16px",
          maxWidth: "600px",
          width: "100%",
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 10px 40px rgba(0, 0, 0, 0.3)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: "1.5rem",
            borderBottom: "1px solid #e0e0e0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h2 style={{ margin: 0, color: "#1e6078", fontSize: "1.5rem" }}>
            {t.title}
          </h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: "1.5rem",
              cursor: "pointer",
              color: "#666",
              padding: "0",
              width: "30px",
              height: "30px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: "1.5rem" }}>
          <p style={{ color: "#555", marginBottom: "1.5rem" }}>
            {t.description}
          </p>

          {/* Essential Cookies */}
          <div
            style={{
              marginBottom: "1.5rem",
              padding: "1rem",
              backgroundColor: "#f8f9fa",
              borderRadius: "8px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.5rem",
              }}
            >
              <h3 style={{ margin: 0, color: "#1e6078", fontSize: "1.1rem" }}>
                {t.essential}
              </h3>
              <input
                type="checkbox"
                checked={true}
                disabled
                style={{
                  width: "20px",
                  height: "20px",
                  cursor: "not-allowed",
                }}
              />
            </div>
            <p style={{ margin: 0, color: "#666", fontSize: "0.9rem" }}>
              {t.essentialDesc}
            </p>
          </div>

          {/* Analytical Cookies */}
          <div
            style={{
              marginBottom: "1.5rem",
              padding: "1rem",
              backgroundColor: "#f8f9fa",
              borderRadius: "8px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.5rem",
              }}
            >
              <h3 style={{ margin: 0, color: "#1e6078", fontSize: "1.1rem" }}>
                {t.analytical}
              </h3>
              <input
                type="checkbox"
                checked={preferences.analytical}
                onChange={(e) =>
                  setPreferences({ ...preferences, analytical: e.target.checked })
                }
                style={{
                  width: "20px",
                  height: "20px",
                  cursor: "pointer",
                }}
              />
            </div>
            <p style={{ margin: 0, color: "#666", fontSize: "0.9rem" }}>
              {t.analyticalDesc}
            </p>
          </div>

          {/* Marketing Cookies */}
          <div
            style={{
              marginBottom: "1.5rem",
              padding: "1rem",
              backgroundColor: "#f8f9fa",
              borderRadius: "8px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.5rem",
              }}
            >
              <h3 style={{ margin: 0, color: "#1e6078", fontSize: "1.1rem" }}>
                {t.marketing}
              </h3>
              <input
                type="checkbox"
                checked={preferences.marketing}
                onChange={(e) =>
                  setPreferences({ ...preferences, marketing: e.target.checked })
                }
                style={{
                  width: "20px",
                  height: "20px",
                  cursor: "pointer",
                }}
              />
            </div>
            <p style={{ margin: 0, color: "#666", fontSize: "0.9rem" }}>
              {t.marketingDesc}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "1.5rem",
            borderTop: "1px solid #e0e0e0",
            display: "flex",
            gap: "0.75rem",
            flexWrap: "wrap",
            justifyContent: "flex-end",
          }}
        >
          <button
            onClick={handleRejectAll}
            style={{
              padding: "0.75rem 1.5rem",
              border: "1px solid #ccc",
              borderRadius: "8px",
              backgroundColor: "#fff",
              color: "#666",
              cursor: "pointer",
              fontSize: "1rem",
              fontWeight: "500",
              transition: "all 0.3s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#f8f9fa";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#fff";
            }}
          >
            {t.rejectAll}
          </button>
          <button
            onClick={handleSave}
            style={{
              padding: "0.75rem 1.5rem",
              border: "1px solid #0785f6",
              borderRadius: "8px",
              backgroundColor: "#fff",
              color: "#0785f6",
              cursor: "pointer",
              fontSize: "1rem",
              fontWeight: "500",
              transition: "all 0.3s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#d7ecf6";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#fff";
            }}
          >
            {t.savePreferences}
          </button>
          <button
            onClick={handleAcceptAll}
            style={{
              padding: "0.75rem 1.5rem",
              border: "none",
              borderRadius: "8px",
              backgroundColor: "#0785f6",
              color: "#fff",
              cursor: "pointer",
              fontSize: "1rem",
              fontWeight: "500",
              transition: "all 0.3s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#0670d1";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#0785f6";
            }}
          >
            {t.acceptAll}
          </button>
        </div>
      </div>
    </div>
  );
}
