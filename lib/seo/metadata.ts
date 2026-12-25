import type { Metadata } from "next";

const SITE_URL = "https://www.upgrowplan.com";
const SITE_NAME = "Upgrowplan";

// ─── Title / description length (01.12.2026 · owner «Б сначала»; Bing Webmaster «Title too long»,
// «Meta Description too long or too short» on /blog/online-english-school-market-2026-competitor-analysis: 86 / 217 chars).
// Bing: title about 65 chars, description 25–160 (text of the Bing SEO report). Google: no hard limit, truncated to the device
// width; site name at the start or end after a delimiter; generated descriptions are fine when readable and page-specific
// (developers.google.com/search/docs/appearance/title-link, …/snippet). Prod 01.12: 74 of 114 pages over 65, 44 over 160, 24 empty.
export const TITLE_TEMPLATE = `%s | ${SITE_NAME}`;
export const TITLE_MAX = 65;
export const DESCRIPTION_MIN = 25;
export const DESCRIPTION_MAX = 160;
const TITLE_SUFFIX_LENGTH = TITLE_TEMPLATE.length - "%s".length;

/** Title for Metadata: with the « | Upgrowplan» template while it fits 65 chars, the bare title otherwise. */
export function fitTitle(title: string): string | { absolute: string } {
  return title.length + TITLE_SUFFIX_LENGTH > TITLE_MAX ? { absolute: title } : title;
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", mdash: "—", ndash: "–", laquo: "«", raquo: "»", hellip: "…" };

/** HTML or plain post text → one line of plain text. */
export function plainText(value: string | null | undefined): string {
  return (value || "")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e: string) => {
      if (e[0] !== "#") return ENTITIES[e.toLowerCase()] ?? m;
      const code = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    })
    .replace(/\*\*|__/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** First candidate with at least 25 chars (else the first non-empty one), cut to 160 chars on a word boundary with «…». */
export function fitDescription(...candidates: (string | null | undefined)[]): string {
  const texts = candidates.map(plainText).filter(Boolean);
  const text = texts.find((t) => t.length >= DESCRIPTION_MIN) ?? texts[0] ?? "";
  if (text.length <= DESCRIPTION_MAX) return text;
  const cut = text.slice(0, DESCRIPTION_MAX - 1);
  const space = cut.lastIndexOf(" ");
  return (space >= DESCRIPTION_MIN ? cut.slice(0, space) : cut).replace(/[\s,;:.—–-]+$/, "") + "…";
}

function buildOgImageUrl(title: string, description: string, locale: string): string {
  const params = new URLSearchParams({ title, description, locale });
  return `${SITE_URL}/api/og?${params.toString()}`;
}

type Locale = "en" | "ru";

interface PageMetaInput {
  locale: Locale;
  path: string; // e.g. "/about" or "/ru/about"
  enPath: string; // canonical English path, e.g. "/about"
  ruPath: string; // canonical Russian path, e.g. "/ru/about"
  title: { en: string; ru: string };
  description: { en: string; ru: string };
}

export function buildMetadata({
  locale,
  path,
  enPath,
  ruPath,
  title,
  description,
}: PageMetaInput): Metadata {
  const isRu = locale === "ru";
  const pageTitle = isRu ? title.ru : title.en;
  const pageDescription = fitDescription(isRu ? description.ru : description.en);
  const canonicalUrl = `${SITE_URL}${path}`;
  const enUrl = `${SITE_URL}${enPath}`;
  const ruUrl = `${SITE_URL}${ruPath}`;
  const ogImageUrl = buildOgImageUrl(pageTitle, pageDescription, locale);

  // Homepage uses absolute title to avoid template duplication ("Brand | Brand")
  const titleValue =
    path === "/" || path === "/ru"
      ? { absolute: pageTitle }
      : fitTitle(pageTitle);

  return {
    title: titleValue,
    description: pageDescription,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        "en": enUrl,
        "ru": ruUrl,
        "x-default": enUrl,
      },
    },
    openGraph: {
      type: "website",
      url: canonicalUrl,
      siteName: SITE_NAME,
      title: pageTitle,
      description: pageDescription,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: pageTitle,
        },
      ],
      locale: isRu ? "ru_RU" : "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: pageDescription,
      images: [ogImageUrl],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

// ─── Page metadata definitions ───────────────────────────────────────────────

export const pageMeta = {
  home: {
    // Homepage bypasses the template via absolute — brand is the title itself
    title: {
      en: "Upgrowplan — AI Business Plan Generator & Market Research",
      ru: "Upgrowplan — ИИ-генератор бизнес-планов и анализ рынка",
    },
    description: {
      en: "Check your market before you invest: real competitors and their prices, market size with source, year and method — in 8–15 minutes. Free beta.",
      ru: "Проверьте рынок до вложений: реальные конкуренты и их цены, объём рынка с источником, годом и методом — за 8–15 минут. Бесплатная бета.",
    },
    enPath: "/",
    ruPath: "/ru",
  },
  about: {
    title: {
      en: "About Upgrowplan — AI Business Planning Platform",
      ru: "О Upgrowplan — ИИ-платформа бизнес-планирования, Хайфа",
    },
    description: {
      // 01.12: shortened by hand to ≤ 160 (was 177 / 166) so the automatic cut does not drop «(beta)» from the facts sheet
      en: "Upgrowplan: AI business planning platform (PlanMaster) from Haifa, Israel, founded 2024 by solo founder Denis Naletov. First module: MarketSense AI (beta).",
      ru: "Upgrowplan — ИИ-платформа бизнес-планирования (PlanMaster) из Хайфы, основана в 2024 году Денисом Налетовым; первый модуль — MarketSense AI (бета).",
    },
    enPath: "/about",
    ruPath: "/ru/about",
  },
  products: {
    title: {
      en: "Consulting: Business Plans & Market Research",
      ru: "Консалтинг: бизнес-планы и исследования рынка",
    },
    description: {
      en: "Business plans, market research and financial models by an economist with 230+ plans in 15 countries and 10 years as a bank credit officer.",
      ru: "Бизнес-планы, исследования рынка и финмодели от экономиста: 230+ планов в 15 странах и 10 лет кредитным специалистом в банке.",
    },
    enPath: "/products",
    ruPath: "/ru/products",
  },
  blog: {
    title: {
      en: "AI Business Planning & Market Research Blog",
      ru: "Блог об ИИ-валидации бизнеса",
    },
    description: {
      en: "Guides on AI market research, business plan writing, startup validation, financial modeling, and investor prep for founders, analysts, and consultants.",
      ru: "Материалы об ИИ-исследованиях рынка, бизнес-планах, валидации стартапов, финмоделировании и подготовке к инвесторам — для фаундеров и аналитиков.",
    },
    enPath: "/blog",
    ruPath: "/ru/blog",
  },
  contacts: {
    title: {
      en: "Contact | AI Business Planning Support",
      ru: "Контакты | Поддержка Upgrowplan",
    },
    description: {
      en: "Get in touch with the Upgrowplan team. Questions about AI business plans, market research, or partnership — we're here to help.",
      ru: "Свяжитесь с командой Upgrowplan. Вопросы о бизнес-планах с ИИ, исследованиях рынка или партнёрстве — мы готовы помочь.",
    },
    enPath: "/contacts",
    ruPath: "/ru/contacts",
  },
  privacy: {
    title: {
      en: "Privacy Policy",
      ru: "Политика конфиденциальности",
    },
    description: {
      en: "Read Upgrowplan's privacy policy to understand how we collect, use, and protect your personal data.",
      ru: "Прочитайте политику конфиденциальности Upgrowplan, чтобы понять, как мы собираем, используем и защищаем ваши персональные данные.",
    },
    enPath: "/privacy",
    ruPath: "/ru/privacy",
  },
  solutions: {
    title: {
      en: "AI Startup Validation Tools & Business Plans",
      ru: "ИИ-инструменты валидации стартапа",
    },
    description: {
      en: "Upgrowplan tools: MarketSense AI market research (free beta), FinPilot and Relocation (free); PlanMaster and Business Pulse in development.",
      ru: "Инструменты Upgrowplan: исследование рынка MarketSense AI (бесплатная бета), FinPilot и Relocation (бесплатно); PlanMaster и Business Pulse — в разработке.",
    },
    enPath: "/solutions",
    ruPath: "/ru/solutions",
  },
  marketResearch: {
    title: {
      en: "AI Market Research: Competitors, Prices, Market Size",
      ru: "ИИ-исследование рынка: конкуренты, цены, объём",
    },
    description: {
      en: "MarketSense AI: real competitors and their prices with source pages, market size with source, year and method — in 8–15 minutes. Free beta.",
      ru: "MarketSense AI: реальные конкуренты и их цены со страницами-источниками, объём рынка с источником, годом и методом — за 8–15 минут. Бесплатная бета.",
    },
    enPath: "/solutions/marketResearch",
    ruPath: "/ru/solutions/marketResearch",
  },
  marketResearchDescription: {
    // [25.12.2026 · owner «1 да»] Search Console, 28 days to 23.12: this page is shown for «ai market research firm» (19, pos. 49.8),
    // «automated market research» (9, pos. 53.2), «… platform» / «… software» — none of them in the old title.
    title: {
      en: "Automated AI Market Research Platform",
      ru: "ИИ-инструмент исследования рынка",
    },
    description: {
      en: "Automated AI market research platform: real competitors and their prices with source pages, market size with source and method — in 8–15 minutes.",
      ru: "ИИ-исследование рынка с живыми веб-данными, картой конкурентов, валидацией источников и оценкой объёма за минуты — MarketSense AI Agent.",
    },
    enPath: "/solutions/marketResearch/descriptionPage",
    ruPath: "/ru/solutions/marketResearch/descriptionPage",
  },
  plan: {
    title: {
      en: "AI Business Plan Generator",
      ru: "ИИ Генератор бизнес-планов",
    },
    description: {
      en: "Create a professional AI-generated business plan in minutes. Tailored for investors, banks, and internal strategy.",
      ru: "Создайте профессиональный бизнес-план с помощью ИИ за несколько минут. Для инвесторов, банков и внутренней стратегии.",
    },
    enPath: "/ai-business-plan-generator",
    ruPath: "/ru/ai-business-plan-generator",
  },
  planMaster: {
    title: {
      en: "PlanMaster AI | Business Plan Generator UNIDO/EBRD",
      ru: "PlanMaster AI | Генератор бизнес-планов ЮНИДО/ЕБРР",
    },
    description: {
      en: "Generate investor-ready business plans with AI — UNIDO/EBRD standards. Financial modelling, market analysis, Skeptic Agent hallucination check.",
      ru: "Генерируйте бизнес-планы инвесторского качества с ИИ по стандартам ЮНИДО и ЕБРР. Финансовое моделирование, анализ рынка и проверка Skeptic Agent.",
    },
    enPath: "/ai-business-plan-generator",
    ruPath: "/ru/ai-business-plan-generator",
  },
  planMasterDescription: {
    title: {
      en: "How PlanMaster AI Works | UNIDO Business Plan Method",
      ru: "Как работает PlanMaster AI | Метод ЮНИДО/ЕБРР",
    },
    description: {
      en: "PlanMaster AI: RAG + live search + Python financial modelling + Skeptic Agent. Outputs Word/PDF business plan following UNIDO/EBRD investor standards.",
      ru: "PlanMaster AI: RAG + живой поиск + финансовое моделирование на Python + Skeptic Agent. Бизнес-план в Word/PDF по стандартам ЮНИДО/ЕБРР для инвесторов.",
    },
    enPath: "/ai-business-plan-generator",
    ruPath: "/ru/ai-business-plan-generator",
  },
  synthFocusLab: {
    title: {
      en: "Synth Focus Lab | AI Virtual Focus Groups & Surveys",
      ru: "Synth Focus Lab | ИИ Фокус-группы и опросы",
    },
    description: {
      en: "Run AI-powered virtual focus groups with synthetic personas. Test product ideas, pricing, and messaging — no real participant recruitment needed.",
      ru: "Проводите виртуальные фокус-группы с ИИ-персонами. Тестируйте продукт, ценообразование и позиционирование — без рекрутинга реальных участников.",
    },
    enPath: "/solutions/synthFocusLab",
    ruPath: "/ru/solutions/synthFocusLab",
  },
  synthFocusLabDescription: {
    title: {
      en: "How Synth Focus Lab Works | AI Synthetic Respondents",
      ru: "Как работает Synth Focus Lab | ИИ-респонденты",
    },
    description: {
      en: "Synth Focus Lab builds AI personas from market data, simulates discussions, and surfaces consumer sentiment — faster than traditional research.",
      ru: "Synth Focus Lab создаёт ИИ-персоны из рыночных данных, симулирует дискуссии и выявляет настроения потребителей — быстрее и дешевле классики.",
    },
    enPath: "/solutions/synthetic-customer-research",
    ruPath: "/ru/solutions/synthetic-customer-research",
  },
  socialPlanMaster: {
    title: {
      en: "Social Plan Master | AI Social Media Strategy",
      ru: "Social Plan Master | ИИ Стратегия в соцсетях",
    },
    description: {
      en: "Build a data-driven social media strategy with AI. Content plans, audience analysis, and platform recommendations.",
      ru: "Создайте стратегию в социальных сетях с ИИ: контент-планы, анализ аудитории и рекомендации по платформам.",
    },
    enPath: "/solutions/socialPlanMaster",
    ruPath: "/ru/solutions/socialPlanMaster",
  },
  finBuddy: {
    title: {
      en: "FinPilot Free | AI Financial Model & P&L Generator",
      ru: "FinPilot Free | ИИ Финансовая модель и P&L",
    },
    description: {
      en: "Free AI financial modelling: P&L, cash flow, break-even, 3-year projections, sensitivity analysis — deterministic Python, no AI guesses.",
      ru: "Бесплатное ИИ-финмоделирование: P&L, денежные потоки, точка безубыточности, прогноз на 3 года, анализ чувствительности — Python-расчёты.",
    },
    enPath: "/solutions/fin-buddy",
    ruPath: "/ru/solutions/fin-buddy",
  },
  openAbroad: {
    title: {
      en: "Open Abroad | AI International Business Expansion",
      ru: "Open Abroad | ИИ Открытие бизнеса за рубежом",
    },
    description: {
      en: "Free AI tool for international business expansion: country comparison, regulatory requirements, tax overview, and market entry strategy — for 50+ countries.",
      ru: "Бесплатный ИИ-инструмент для открытия бизнеса за рубежом: сравнение стран, регуляторные требования, налоги и стратегия выхода — для 50+ стран.",
    },
    enPath: "/solutions/openAbroad",
    ruPath: "/ru/solutions/openAbroad",
  },
  businessPulse: {
    title: {
      // [19.12.2026 · owner «Б»] Google 30 d: 30 impressions, position 6.7, 0 clicks; the page's top query is
      // «competitor activity» (15 impressions, position 3.7) — the title now names it
      en: "Track Competitor Activity Daily | Business Pulse",
      ru: "Мониторинг активности конкурентов | Business Pulse",
    },
    description: {
      en: "Track competitor activity daily: price cuts, promos, new rivals and market signals, summarized by AI. In development — join the early-access list.",
      ru: "Активность конкурентов каждый день: снижение цен, акции, новые игроки и сигналы рынка — сводка ИИ. В разработке — запишитесь в ранний доступ.",
    },
    enPath: "/solutions/businessPulse",
    ruPath: "/ru/solutions/businessPulse",
  },
  aiBizPlanGenerator: {
    title: {
      en: "AI Business Plan Generator — Investor-Ready",
      ru: "ИИ-генератор бизнес-планов инвесторского уровня",
    },
    description: {
      en: "Create an investor-ready business plan with AI: synthetic-respondent validation, live market research, Python financial model — UNIDO/EBRD standards.",
      ru: "Бизнес-план инвесторского уровня с ИИ: проверка на респондентах, живое исследование рынка, финмодель на Python — стандарты ЮНИДО/ЕБРР.",
    },
    enPath: "/ai-business-plan-generator",
    ruPath: "/ru/ai-business-plan-generator",
  },
  // [24.12.2026] hypothesis-test page, noindex (app/[locale]/pricing/page.tsx)
  pricing: {
    title: {
      en: "Pricing — MarketSense AI market research plans",
      ru: "Тарифы — исследование рынка MarketSense AI",
    },
    description: {
      en: "MarketSense AI plans after the beta: 2, 6 or 20 market researches a month on live data. The service is free during the beta.",
      ru: "Тарифы MarketSense AI после беты: 2, 6 или 20 исследований рынка в месяц на живых данных. Во время беты сервис бесплатный.",
    },
    enPath: "/pricing",
    ruPath: "/ru/pricing",
  },
  whyUpgrowplan: {
    title: {
      en: "Why Upgrowplan vs ChatGPT & Consultants",
      ru: "Почему Upgrowplan, а не ChatGPT и консультанты",
    },
    description: {
      en: "Upgrowplan vs ChatGPT, templates and consultants: competitor prices with their pages, market size with source and method, a skeptic instead of hype.",
      ru: "Upgrowplan против ChatGPT, шаблонов и консультантов: цены конкурентов со страницами, объём рынка с источником и методом, скептик вместо восторгов.",
    },
    enPath: "/why-upgrowplan",
    ruPath: "/ru/why-upgrowplan",
  },
  syntheticCustomerResearch: {
    title: {
      en: "AI Synthetic Customer Research Tool",
      ru: "ИИ синтетический customer research",
    },
    description: {
      en: "AI synthetic customer research on virtual buyers built from real market patterns. Test demand, pricing, objections, and messaging in minutes.",
      ru: "ИИ-customer research на виртуальных покупателях по реальным рыночным паттернам: проверяйте спрос, цены, возражения и позиционирование за минуты.",
    },
    enPath: "/solutions/synthetic-customer-research",
    ruPath: "/ru/solutions/synthetic-customer-research",
  },
} as const;
