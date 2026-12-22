"use client";

import "bootstrap/dist/css/bootstrap.min.css";
import Image from "next/image";
import Link from "next/link";
import { aboutFaqItems } from "@/lib/seo/jsonld";

export default function AboutPage() {
  const Card = ({ children }: { children: React.ReactNode }) => (
    <div className="col-md-6 mb-4 d-flex justify-content-center">
      <div
        className="card p-4 h-100 w-100 text-dark border-0"
        style={{
          backgroundColor: "#fff",
          borderRadius: "12px",
          transition: "all 0.3s ease",
        }}
        onMouseEnter={(e) => {
          const el = e.currentTarget;
          el.style.backgroundColor = "#d9ebf5";
          el.style.boxShadow = "0 6px 20px rgba(0,0,0,0.2)";
          el.style.transform = "scale(1.03)";
        }}
        onMouseLeave={(e) => {
          const el = e.currentTarget;
          el.style.backgroundColor = "#fff";
          el.style.boxShadow = "none";
          el.style.transform = "scale(1)";
        }}
      >
        {children}
      </div>
    </div>
  );

  // Component for full-width blocks (no hover effect)
  const FullWidthCard = ({ children }: { children: React.ReactNode }) => (
    <div className="col-12 mb-4">
      <div
        className="card p-4 text-dark border-0 full-width-block"
        style={{
          backgroundColor: "#fff",
          borderRadius: "12px",
        }}
      >
        {children}
      </div>
    </div>
  );

  // Component for team member card
  const TeamMemberCard = ({
    name,
    role,
    description,
    photoSrc,
  }: {
    name: string;
    role: string;
    description: string;
    photoSrc: string;
  }) => (
    <div className="col-md-4 mb-4">
      <div
        className="text-center p-3"
        style={{
          backgroundColor: "#f8f9fa",
          borderRadius: "8px",
          height: "100%",
        }}
      >
        <div className="mx-auto mb-3" style={{ width: "80px", height: "80px" }}>
          <Image
            src={photoSrc}
            alt={`${name} photo`}
            width={80}
            height={80}
            className="rounded-circle"
            style={{ objectFit: "cover", width: "100%", height: "100%" }}
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = "none";
            }}
          />
        </div>
        <h5 className="mb-2" style={{ color: "#1e6078" }}>
          {name}
        </h5>
        <p className="text-muted small mb-3">{role}</p>
        <p className="mb-0 small">{description}</p>
      </div>
    </div>
  );

  return (
    <div style={{ backgroundColor: "#f8f9fa", minHeight: "100vh" }}>

      {/* PAGE CONTENT */}
      <main className="container py-3">

        <div className="row justify-content-center">
          <FullWidthCard>
            <h2 className="text-center mb-4" style={{ color: "#1e6078" }}>
              Founder
            </h2>
            <p className="mb-4 text-center">
              Upgrowplan is a solo-founder project based in Haifa, Israel: the founder builds the
              product together with AI agents.
            </p>

            <div className="row justify-content-center">
              <TeamMemberCard
                name="Denis Naletov"
                role="Founder, economist, full-stack developer"
                description="10 years as a credit officer at Sberbank, reviewing business plans from the bank's side. Since then — 230+ business plans, financial models and feasibility studies for clients in 15 countries; $2.45M+ raised by clients. Building Upgrowplan so that every figure in a plan can be checked."
                photoSrc="/images/denis.jpg"
              />
            </div>
          </FullWidthCard>
        </div>

        <div className="row">
          <Card>
            <h2 className="text-center" style={{ color: "#1e6078" }}>
              Why Upgrowplan exists
            </h2>
            <p>
              For 10 years I worked as a credit officer at Sberbank: I assessed
              business plans from the bank&apos;s side and checked collateral in
              person — from a luxury yacht to 40 tons of frozen herring in a cold
              store. Then I prepared business plans for companies and
              entrepreneurs in different countries, including contract work for
              an entrepreneur support centre.
            </p>
            <p>
              On both sides of the table the weak spot was the same: numbers
              nobody could trace — a market size from nowhere, a competitor&apos;s
              price from another city. Upgrowplan exists so that every key
              figure has a page behind it, and weak evidence is named instead of
              hidden.
            </p>
            <p>
              <em>— Denis Naletov, founder</em>
            </p>
          </Card>

          <Card>
            <h2 className="text-center" style={{ color: "#1e6078" }}>
              Our approach
            </h2>
            <ul>
              <li>
                Honest about gaps. An estimate is labelled as an estimate, and a
                weak case gets a cautious verdict.
              </li>
              <li>
                Better a warning than an illusion. We would rather point out a
                possible loss than paint a profit that the data does not support.
              </li>
              <li>
                Keep what works. We test on real markets and remove what does not
                help.
              </li>
            </ul>
          </Card>
        </div>

        <div className="row">
          <Card>
            <h2 className="text-center" style={{ color: "#1e6078" }}>
              Industries
            </h2>
            <ul>
              <li>Farms & agritourism — 119 projects</li>
              <li>Construction (residential, hotels) — 6 projects</li>
              <li>Cafes & restaurants — 7 projects</li>
              <li>Logistics & distribution — 12 projects</li>
              <li>Manufacturing companies — 5 projects</li>
              <li>Tech & service startups — 6 projects</li>
              <li>Other areas — from agritourism to international logistics</li>
              <li>Also: 35+ financial models and 28 market studies</li>
            </ul>
          </Card>

          <Card>
            <h2 className="text-center" style={{ color: "#1e6078" }}>
              Competencies
            </h2>
            <ul>
              <li>Economic and financial analysis</li>
              <li>Mathematical analysis and economic models</li>
              <li>Classic and digital marketing expertise</li>
              <li>Tax and financial law</li>
              <li>Resource, project and HR management</li>
              <li>Accounting systems: 1C, SAP, Power BI</li>
              <li>Data processing: Excel, SQL, MongoDB</li>
            </ul>
          </Card>
        </div>

        {/* "New block" — full-width block */}

        <div className="row">
          <Card>
            <h2 className="text-center" style={{ color: "#1e6078" }}>
              Coming next
            </h2>
            <ul>
              <li>PlanMaster AI — business plan generator built on MarketSense data (in development)</li>
              <li>Business Pulse Workspace — AI department for market and competitor monitoring</li>
              <li>Synth Focus Lab — virtual focus groups; returning after a quality check</li>
              <li>Unified dashboard — centralized access to all tools and reports</li>
            </ul>
          </Card>

          <Card>
            <h2 className="text-center" style={{ color: "#1e6078" }}>
              Technology stack
            </h2>
            <ul>
              <li>Python / FastAPI — backend services and AI pipelines</li>
              <li>Next.js / TypeScript / React — web application</li>
              <li>PostgreSQL — primary data store</li>
              <li>RAG (Retrieval-Augmented Generation) — live search context for LLMs</li>
              <li>LLM API integrations (OpenAI, Anthropic, Google)</li>
              <li>Vercel + Hetzner (Dokku) — deployment and hosting</li>
              <li>CI/CD pipelines</li>
            </ul>
          </Card>
        </div>

        {/* ── FAQ ── */}
        <div className="row justify-content-center">
          <FullWidthCard>
            <h2 className="text-center mb-4" style={{ color: "#1e6078" }}>
              Frequently Asked Questions
            </h2>
            <div className="accordion" id="aboutFaqEn">
              {aboutFaqItems.en.map((item, n) => ({ id: `faqe${n + 1}`, ...item })).map(({ id, q, a }, i) => (
                <div className="accordion-item border-0 mb-2" key={id} style={{ borderRadius: "8px", overflow: "hidden" }}>
                  <h3 className="accordion-header">
                    <button
                      className={`accordion-button ${i !== 0 ? "collapsed" : ""}`}
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target={`#${id}`}
                      aria-expanded={i === 0 ? "true" : "false"}
                      style={{ fontWeight: 600, color: "#1e6078", backgroundColor: "#f0f7ff" }}
                    >
                      {q}
                    </button>
                  </h3>
                  <div
                    id={id}
                    className={`accordion-collapse collapse ${i === 0 ? "show" : ""}`}
                    data-bs-parent="#aboutFaqEn"
                  >
                    <div className="accordion-body" style={{ color: "#334155", lineHeight: 1.75 }}>
                      {a}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </FullWidthCard>
        </div>

        {/* "We're open" — full-width block */}
        <div className="row justify-content-center">
          <FullWidthCard>
            <h2 className="text-center" style={{ color: "#1e6078" }}>
              We're open
            </h2>
            <p className="text-center">
              Upgrowplan grows with the community. We value feedback, love
              experiments and are open to partnerships.
              <br />
              If you want to propose an idea, test beta features or just talk —{" "}
              <Link href="/contacts">leave a request</Link> or write to us
              directly.
            </p>
            <p className="text-center mb-0">
              <a href="mailto:info@upgrowplan.com">info@upgrowplan.com</a>
              {" · "}
              <a href="https://www.linkedin.com/company/upgrowplan" target="_blank" rel="noopener noreferrer">LinkedIn</a>
              {" · "}
              <a href="https://t.me/upgrowplan" target="_blank" rel="noopener noreferrer">Telegram</a>
              {" · "}
              <a href="https://www.trustpilot.com/review/upgrowplan.com" target="_blank" rel="noopener noreferrer">
                Leave a review on Trustpilot
              </a>
            </p>
          </FullWidthCard>
        </div>
      </main>

      {/* FOOTER */}
    </div>
  );
}
