"use client";

import Link from "next/link";
import Header from "../../components/Header";
import { pageFaqs } from "@/lib/seo/jsonld";

const FONT = '"Inter", "SF Pro Display", "Segoe UI", Arial, sans-serif';

// [21.12 · owner «вариант А»] one FAQ source with the FAQPage schema (lib/seo/jsonld.ts → pageFaqs.whyUpgrowplan)
const faqs = pageFaqs.whyUpgrowplan.en.map(({ question, answer }) => ({ q: question, a: answer }));

const comparisonRows = [
  { feature: "Competitors' real prices, with the page they came from", upgrow: true, chatgpt: "partial", template: false, consultant: true },
  { feature: "Market size with source, year, method and range", upgrow: true, chatgpt: "partial", template: false, consultant: "depends" },
  { feature: "Numbers calculated by code, not written by a model", upgrow: true, chatgpt: false, template: "your formulas", consultant: true },
  { feature: "Weak evidence flagged, verdict limited (Skeptic Agent)", upgrow: true, chatgpt: false, template: false, consultant: "partial" },
  { feature: "Business plan to UNIDO / EBRD structure", upgrow: "consulting now; PlanMaster in development", chatgpt: false, template: false, consultant: "depends" },
  { feature: "Time to ready", upgrow: "8–15 min (market research)", chatgpt: "minutes", template: "DIY", consultant: "days to weeks" },
  { feature: "Cost", upgrow: "free in beta", chatgpt: "free / paid plans", template: "free", consultant: "priced per project" },
];

const reasons = [
  { icon: "🔍", title: "Data first, then text", text: "Competitors and reviews come from Google Maps, prices from delivery platforms and competitors' own websites, market size from published reports and statistics. The figures come from pages found at the moment of your request, not from the model's memory." },
  { icon: "🧮", title: "Numbers calculated by code", text: "The average check and the market size (TAM, SAM, SOM) — and, in PlanMaster, the financial model — are calculated by deterministic Python scripts. Only prices of named competitors go into the average check." },
  { icon: "🕵️", title: "A skeptic, not a cheerleader", text: "The Skeptic Agent marks weak evidence and limits the verdict. In our Berlin pizza example the verdict was 'conditional launch (pilot)': the number of customers was modelled, not given, so the report asks for a pilot before investing." },
  { icon: "🏦", title: "Built by someone who read plans at a bank", text: "The founder spent 10 years as a bank credit officer reviewing business plans, then wrote 230+ of them for clients in 15 countries. Expert plans and PlanMaster follow the UNIDO / EBRD structure that banks and funds expect." },
];

function CellVal({ val }: { val: boolean | string }) {
  if (val === true) return <span style={{ color: "#16a34a", fontWeight: 700 }}>✓</span>;
  if (val === false) return <span style={{ color: "#dc2626" }}>✗</span>;
  return <span style={{ color: "#64748b", fontSize: "0.88rem" }}>{val}</span>;
}

export default function WhyUpgrowplanEn() {
  return (
    <div style={{ fontFamily: FONT, color: "#171717" }}>
      <Header />
      <main>

        {/* Hero */}
        <section style={{ background: "#d9ebf5", padding: "4rem 1rem 3.5rem" }}>
          <div style={{ maxWidth: 820, margin: "0 auto", textAlign: "center" }}>
            <div style={{ display: "inline-block", background: "#1e6078", color: "#fff", borderRadius: 20, padding: "0.3rem 1rem", fontSize: "0.85rem", fontWeight: 600, marginBottom: "1.25rem", letterSpacing: "0.05em" }}>
              COMPARISON
            </div>
            <h1 style={{ fontSize: "clamp(2.4rem, 4vw, 3.8rem)", fontWeight: 700, color: "#1e6078", lineHeight: 1.15, marginBottom: "1.25rem" }}>
              Why Upgrowplan instead of ChatGPT or a consultant?
            </h1>
            <p style={{ fontSize: "1.1rem", color: "#171717", maxWidth: 640, margin: "0 auto 2rem", lineHeight: 1.65 }}>
              An AI report is only as good as the evidence behind it. Here is what Upgrowplan does differently — and, honestly, what ChatGPT, templates and consultants do well.
            </p>
          </div>
        </section>

        {/* 4 reasons */}
        <section style={{ padding: "3.5rem 1rem", background: "#ffffff" }}>
          <div style={{ maxWidth: 900, margin: "0 auto" }}>
            <h2 style={{ fontSize: "clamp(1.7rem, 2.4vw, 2.3rem)", fontWeight: 700, color: "#01346e", marginBottom: "2.5rem", textAlign: "center" }}>
              4 differences that matter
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
              Full comparison
            </h2>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.93rem", fontFamily: FONT }}>
                <thead>
                  <tr style={{ background: "#01346e", color: "#fff" }}>
                    <th style={{ padding: "0.85rem 1rem", textAlign: "left", fontWeight: 600 }}>Feature</th>
                    <th style={{ padding: "0.85rem 1rem", textAlign: "center", fontWeight: 700, color: "#7dd3fc" }}>Upgrowplan</th>
                    <th style={{ padding: "0.85rem 1rem", textAlign: "center", fontWeight: 600 }}>ChatGPT</th>
                    <th style={{ padding: "0.85rem 1rem", textAlign: "center", fontWeight: 600 }}>Template</th>
                    <th style={{ padding: "0.85rem 1rem", textAlign: "center", fontWeight: 600 }}>Consultant</th>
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
              Frequently asked questions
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
              See the difference yourself
            </h2>
            <p style={{ fontSize: "1.1rem", color: "#d9ebf5", marginBottom: "2rem", lineHeight: 1.65 }}>
              Open the sample MarketSense report and compare it with what ChatGPT gives you for the same question: check whether you can open the page behind each number.
            </p>
            <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/solutions/marketResearch/descriptionPage#sample-report" style={{ background: "transparent", color: "#d9ebf5", padding: "0.85rem 2rem", borderRadius: 8, textDecoration: "none", fontWeight: 600, fontSize: "1rem", border: "2px solid rgba(217,235,245,0.4)" }}>
                See a sample report
              </Link>
            </div>
          </div>
        </section>

      </main>
      {/* [24.12.2026] the footer comes from app/layout.tsx — a second one here was rendered twice */}
    </div>
  );
}
