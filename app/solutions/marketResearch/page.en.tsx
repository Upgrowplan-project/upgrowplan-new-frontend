"use client";

import { wakeUserService } from "./wakeResearchServices";
import { PLANNED_MAINTENANCE } from "@/lib/backendStatus";
import { useState, useEffect, useRef } from "react";
import Header from "../../../components/Header";
import Grade from "../../../components/Grade";
import PriceQuestion from "../../../components/PriceQuestion";
import styles from "./marketResearch.module.css";
import { marketResearchFetch } from "./apiFetch";
import { ACCOUNT_AFTER_MIN, minutesSince } from "./reportAge";
import { monitoringFetch } from "../../monitoring/lib/api";
import BetaRunsPanel from "./BetaRunsPanel";
import { FiBarChart2, FiCheck, FiAlertCircle, FiDownload, FiFile, FiRefreshCw, FiUpload } from "react-icons/fi";

// Countries where Google CSE coverage is limited — reports may have lower confidence.
// Shown as a soft warning in the UI; backend still processes the request.
const LOW_COVERAGE_COUNTRIES = new Set([
  "Vietnam", "China", "Bangladesh", "Pakistan", "Sri Lanka",
  "Tanzania", "Nigeria", "Kenya", "Ethiopia",
  "Myanmar", "Cambodia", "Laos",
  "Nepal", "Mongolia",
]);

// Backend base URL. On Vercel set NEXT_PUBLIC_MARKET_RESEARCH_API_URL to the deployed
// Heroku app (e.g. https://your-mrs.herokuapp.com). Falls back to localhost for dev.
// NEXT_PUBLIC_ vars are inlined at build time — must be set in the Vercel project.
const API_BASE =
  process.env.NEXT_PUBLIC_MARKET_RESEARCH_API_URL || "http://localhost:8005";

const WARMING_UP_MESSAGE =
  "The service is starting after a pause — usually under a minute. The button turns on by itself; your form is kept.";

// [ТЗ-5.2] Active-research handle persisted OUTSIDE React state (localStorage) so closing or
// reloading the tab does not lose a running job. Backend job state survives in Redis and is
// reachable by research_id; on mount we reconnect and either resume polling or show the report.
// Fail-safe: every localStorage access is guarded (SSR / private-mode / quota → no crash).
const ACTIVE_RESEARCH_KEY = "marketResearch:activeResearch:en";
type ActiveResearchMeta = {
  research_id: string;
  startedAt: number;
  productName?: string;
  industry?: string;
  location?: string;
};
const saveActiveResearch = (m: ActiveResearchMeta) => {
  try { localStorage.setItem(ACTIVE_RESEARCH_KEY, JSON.stringify(m)); } catch {}
};
const clearActiveResearch = () => {
  try { localStorage.removeItem(ACTIVE_RESEARCH_KEY); } catch {}
};
const loadActiveResearch = (): ActiveResearchMeta | null => {
  try {
    const r = localStorage.getItem(ACTIVE_RESEARCH_KEY);
    return r ? (JSON.parse(r) as ActiveResearchMeta) : null;
  } catch { return null; }
};

// Predefined countries: value=English (sent to API/geocoding), label=English (shown to user)
// Sorted alphabetically by label. English value ensures DRA queries don't need geocoding for country part.
const COUNTRIES = [
  { value: "Argentina", label: "Argentina" },
  { value: "Armenia", label: "Armenia" },
  { value: "Australia", label: "Australia" },
  { value: "Austria", label: "Austria" },
  { value: "Azerbaijan", label: "Azerbaijan" },
  { value: "Bangladesh", label: "Bangladesh" },
  { value: "Belarus", label: "Belarus" },
  { value: "Belgium", label: "Belgium" },
  { value: "Brazil", label: "Brazil" },
  { value: "Bulgaria", label: "Bulgaria" },
  { value: "Canada", label: "Canada" },
  { value: "Chile", label: "Chile" },
  { value: "China", label: "China" },
  { value: "Colombia", label: "Colombia" },
  { value: "Croatia", label: "Croatia" },
  { value: "Czech Republic", label: "Czech Republic" },
  { value: "Denmark", label: "Denmark" },
  { value: "Egypt", label: "Egypt" },
  { value: "Estonia", label: "Estonia" },
  { value: "Finland", label: "Finland" },
  { value: "France", label: "France" },
  { value: "Georgia", label: "Georgia" },
  { value: "Germany", label: "Germany" },
  { value: "Greece", label: "Greece" },
  { value: "Hungary", label: "Hungary" },
  { value: "India", label: "India" },
  { value: "Indonesia", label: "Indonesia" },
  { value: "Ireland", label: "Ireland" },
  { value: "Israel", label: "Israel" },
  { value: "Italy", label: "Italy" },
  { value: "Japan", label: "Japan" },
  { value: "Kazakhstan", label: "Kazakhstan" },
  { value: "Kyrgyzstan", label: "Kyrgyzstan" },
  { value: "Latvia", label: "Latvia" },
  { value: "Lithuania", label: "Lithuania" },
  { value: "Malaysia", label: "Malaysia" },
  { value: "Mexico", label: "Mexico" },
  { value: "Moldova", label: "Moldova" },
  { value: "Morocco", label: "Morocco" },
  { value: "Netherlands", label: "Netherlands" },
  { value: "New Zealand", label: "New Zealand" },
  { value: "Norway", label: "Norway" },
  { value: "Pakistan", label: "Pakistan" },
  { value: "Peru", label: "Peru" },
  { value: "Philippines", label: "Philippines" },
  { value: "Poland", label: "Poland" },
  { value: "Portugal", label: "Portugal" },
  { value: "Romania", label: "Romania" },
  { value: "Russia", label: "Russia" },
  { value: "Saudi Arabia", label: "Saudi Arabia" },
  { value: "Serbia", label: "Serbia" },
  { value: "Singapore", label: "Singapore" },
  { value: "Slovakia", label: "Slovakia" },
  { value: "South Africa", label: "South Africa" },
  { value: "South Korea", label: "South Korea" },
  { value: "Spain", label: "Spain" },
  { value: "Sri Lanka", label: "Sri Lanka" },
  { value: "Sweden", label: "Sweden" },
  { value: "Switzerland", label: "Switzerland" },
  { value: "Taiwan", label: "Taiwan" },
  { value: "Tajikistan", label: "Tajikistan" },
  { value: "Tanzania", label: "Tanzania" },
  { value: "Thailand", label: "Thailand" },
  { value: "Tunisia", label: "Tunisia" },
  { value: "Turkey", label: "Turkey" },
  { value: "Ukraine", label: "Ukraine" },
  { value: "UAE", label: "United Arab Emirates" },
  { value: "UK", label: "United Kingdom" },
  { value: "USA", label: "United States" },
  { value: "Uzbekistan", label: "Uzbekistan" },
  { value: "Vietnam", label: "Vietnam" },
] as const;

type BusinessType = "B2B" | "B2C" | "B2B2C" | "C2C" | "D2C";
type OfferingType = "product" | "service" | "hybrid";
type OfferingSubType =
  | "physical"
  | "digital"
  | "one_time"
  | "subscription"
  | "hourly"
  | "product_plus_service";
type PriceSegment = "budget" | "mid" | "premium";
type ProductType =
  // B2C категории
  | "retail_fmcg"
  | "fashion_apparel"
  | "electronics"
  | "food_beverage"
  | "digital_apps"
  // B2B категории
  | "manufacturing"
  | "wholesale_trade"
  | "corporate_solutions"
  | "business_tech"
  // Маркетплейсы и платформы
  | "marketplace"
  | "p2p_platform"
  // SaaS и цифровые платформы
  | "saas_b2b"
  | "saas_b2c"
  | "cloud_platform"
  // Промышленные рынки
  | "industrial_equipment"
  | "logistics"
  | "construction"
  | "energy"
  | "agriculture"
  // Услуги
  | "consulting"
  | "healthcare"
  | "education"
  | "tourism_hospitality"
  | "financial_services"
  | "horeca"
  | "professional_services"
  | "wellness_fitness"
  | "beauty_personal_care"
  | "home_services"
  | "legal_services"
  | "pet_services"
  | "pet_grooming"
  | "childcare"
  | "photography_studio"
  | "car_dealership"
  | "coworking"
  // Медиа и развлечения
  | "entertainment_media"
  // Недвижимость
  | "real_estate"
  // Транспорт
  | "transport_mobility"
  // Ремонт и сервис
  | "auto_services"
  | "electronics_repair"
  | "clothing_repair"
  // Ивент
  | "event_services"
  // Мебель и интерьер
  | "furniture_interior"
  // Аптека и оптика
  | "pharmacy_optics"
  // Общее
  | "other";
type ResearchGoal =
  | "market_entry"
  | "product_testing"
  | "competitive_analysis"
  | "target_audience"
  | "pricing_research"
  | "brand_awareness";
type Localization = "local" | "global";

type RequesterRole = "" | "self" | "client" | "investor" | "study";

interface FormData {
  productName: string;
  productDescription: string;
  country: string;
  region: string;
  businessTypes: BusinessType[];
  productTypes: ProductType[];
  localization: Localization | "";
  researchGoals: ResearchGoal[];
  // Тип предложения
  offeringType: OfferingType | "";
  offeringSubType: OfferingSubType | "";
  // Ценовой сегмент
  priceSegment: PriceSegment | "";
  // Масштаб планов заказчика — N для расчёта SOM снизу вверх (ARPU x N).
  // Строка, а не number: пустое поле должно отличаться от нуля, а <input type="number"> в React
  // отдаёт "" при нечисловом вводе — тогда причина ошибки для пользователя пропадает.
  plannedCustomersFirstYear: string;
  plannedCustomersPeriod: string; // [07.11] day | month | year
  plannedAvgCheck: string;
  requesterRole: RequesterRole;
  // Ось «чем ограничена пропускная способность» — определяет СПОСОБ СЧЁТА ёмкости, а не только число.
  capacityLimit: string;
  capacityValue: string;
  // Частота покупки: приводит цену за урок/час/визит к месячному знаменателю конкурентов.
  purchaseFrequency: string;
  // Дополнительные поля
  targetAudience: string;
  competitors: string;
}
// Pre-flight validation contract (mirrors backend request_validator.ValidationResult)
interface ValidationAction {
  label: string;
  type: "set_field" | "clear_field";
  field: string;
  value?: string;
}
interface ValidationIssue {
  field: string;
  code: string;
  message: string;
  actions?: ValidationAction[];
}
interface ValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}
// [06.11 · owner: research pattern p.2–4] research object — the «We identified the object of research as…» window
interface ResearchObjectOption {
  label: string;
  does: string;
  not_included: string;
  unit_of_sale: string;
  compare_with: string;
  source: string;
  custom_text?: string | null;
  model?: string | null;
}
interface InterpretResult {
  status: "ok" | "invalid" | "failed";
  interpretations: ResearchObjectOption[];
  errors: ValidationIssue[];
  service_note?: string | null;
  creator?: boolean; // [02.12 · владелец «а»] группа К (канал на YouTube): окно спрашивает «кто ведёт канал» // [22.11 · Ш4.2] service note (channel on someone else's platform) — code text with a source
}
const CUSTOM_OBJECT_MAX = 150;

interface PipelineAgent {
  name: string;
  status: "waiting" | "running" | "completed" | "timeout" | "failed";
  started_at?: string;
  elapsed_s?: number;
  wave?: number;
}

interface PipelineEvent {
  time: string;
  text: string;
  level: "info" | "warn";
}

interface PipelineStatus {
  agents: PipelineAgent[];
  events: PipelineEvent[];
  progress: number;
  wave_current: number;
  wave_total: number;
}

interface ResearchStatus {
  research_id: string;
  status: "pending" | "in_progress" | "completed" | "failed";
  progress: number;
  current_stage: string;
  error?: string;
  pipeline_status?: PipelineStatus;
  partial_findings?: PartialFindings | null;
}

// [A3/Ш8] Raw findings surfaced DURING the run (first competitor < 3 min). Display-only: the list is
// PRE-validation (a 21→2 funnel is normal), some entries will drop out of the final report → always shown
// with a "being verified" label (owner decision O2). Backend returns null when the flag is off.
interface PartialFindings {
  competitors: { name: string; website?: string; source?: string }[];
  count: number;
  as_of_stage?: string;
  elapsed_s?: number | null;
}

interface MarketSize {
  tam: string;
  sam: string;
  som: string;
}

interface Competitor {
  name: string;
  category: string;
  description: string;
  url?: string;
}

interface CompetitorAnalysis {
  direct_competitors: number;
  indirect_competitors: number;
  potential_competitors: number;
}

interface CompetitiveLandscape {
  summary: string;
  top_competitors?: Competitor[];
  competitor_analysis?: CompetitorAnalysis;
}

interface TargetSegment {
  segment_name: string;
  type: string;
  description: string;
  characteristics?: string[];
  needs?: string[];
}

interface ResearchReport {
  research_id: string;
  executive_summary?: string;
  market_size?: MarketSize;
  competitive_landscape?: CompetitiveLandscape;
  target_segments?: TargetSegment[];
  pricing_analysis?: any;
  docx_path?: string;
}

// Enhanced Report Interfaces
interface EnhancedExecutiveSummary {
  research_objectives: string[];
  key_findings: string[];
  strategic_recommendations: string[];
  market_opportunity_summary: string;
}

interface MarketSizeData {
  tam_value?: string;
  tam_description?: string;
  sam_value?: string;
  sam_description?: string;
  som_value?: string;
  som_description?: string;
  forecast_years?: number;
  growth_rate?: string;
}

interface MarketTrends {
  current_trends: string[];
  growth_drivers: string[];
  market_barriers: string[];
  future_outlook?: string;
}

interface EnhancedMarketAnalysis {
  market_size: MarketSizeData;
  market_trends: MarketTrends;
  market_maturity?: string;
  regulatory_environment?: string;
}

interface AudienceSegment {
  segment_name: string;
  segment_size?: string;
  demographics: string[];
  psychographics: string[];
  behaviors: string[];
  pain_points: string[];
  needs: string[];
  buying_motivations: string[];
  priority?: string;
}

interface EnhancedTargetAudienceAnalysis {
  segments: AudienceSegment[];
  customer_journey?: string;
  decision_making_process?: string;
}

interface CompetitorProfile {
  name: string;
  competitor_type: string;
  market_position?: string;
  market_share?: string;
  strengths: string[];
  weaknesses: string[];
  products_services: string[];
  pricing?: string;
  unique_value_proposition?: string;
  website?: string;
  social_links?: string[];
}

interface SWOTAnalysis {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

interface EnhancedCompetitiveAnalysis {
  competitive_landscape_overview: string;
  direct_competitors: CompetitorProfile[];
  indirect_competitors: CompetitorProfile[];
  market_gaps: string[];
  competitive_advantages: string[];
  swot?: SWOTAnalysis;
}

interface PricingBenchmark {
  competitor_name: string;
  price_range: string;
  pricing_model: string;
  value_proposition: string;
}

interface EnhancedPricingAnalysis {
  market_price_range?: string;
  competitive_pricing: PricingBenchmark[];
  pricing_strategies: string[];
  recommended_pricing?: string;
  price_sensitivity_analysis?: string;
}

interface ActionItem {
  action: string;
  priority: string;
  timeline: string;
  responsible?: string;
  expected_outcome?: string;
}

interface EnhancedStrategicRecommendations {
  go_to_market_strategy: string;
  positioning_statement: string;
  marketing_channels: string[];
  action_plan: ActionItem[];
  success_metrics: string[];
}

interface EnhancedResearchReport {
  research_id: string;
  created_at: string;
  completed_at?: string;
  product_name: string;
  industry: string;
  location: string;
  executive_summary: EnhancedExecutiveSummary;
  market_analysis: EnhancedMarketAnalysis;
  target_audience: EnhancedTargetAudienceAnalysis;
  competitive_analysis: EnhancedCompetitiveAnalysis;
  pricing_analysis: EnhancedPricingAnalysis;
  strategic_recommendations: EnhancedStrategicRecommendations;
  raw_research_data?: any;
  docx_path?: string;
  pdf_path?: string;
}

// Функция для очистки markdown символов из текста
const cleanMarkdown = (text: string): string => {
  if (!text) return "";

  return (
    text
      // Убираем заголовки (###, ##, #)
      .replace(/^#{1,6}\s+/gm, "")
      // Убираем жирный текст (**text** или __text__)
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/__(.+?)__/g, "$1")
      // Убираем курсив (*text* или _text_)
      .replace(/\*(.+?)\*/g, "$1")
      .replace(/_(.+?)_/g, "$1")
      // Убираем bullet points (-, *, •)
      .replace(/^[\s]*[-*•]\s+/gm, "• ")
      // Убираем лишние пустые строки (более 2 подряд)
      .replace(/\n{3,}/g, "\n\n")
      // Убираем code blocks (```)
      .replace(/```[\s\S]*?```/g, "")
      .replace(/`(.+?)`/g, "$1")
      .trim()
  );
};

// [17.10 · owner] the beta for testers covers digital products only (physical niches are not ready yet)
// [21.10 · owner] all types are available again; a hint above the list: digital is the better choice for now
const DIGITAL_ONLY_BETA = false;
const BETA_DIGITAL_HINT = true;

// Digital product types — one place: the research route (handleSubmit) and which form fields are shown.
const DIGITAL_PRODUCT_TYPES: ProductType[] = [
  "saas_b2b", "saas_b2c", "cloud_platform", "digital_apps", "marketplace", "p2p_platform",
] as ProductType[];

export default function MarketResearchPage() {
  const productNameInputRef = useRef<HTMLInputElement>(null);
  const LAST_REQUEST_FORM_DATA_KEY = "marketResearch:lastRequestFormData:en";

  const defaultFormData: FormData = {
    productName: "",
    productDescription: "",
    country: "",
    region: "",
    businessTypes: [],
    productTypes: [],
    localization: "",
    researchGoals: [],
    offeringType: "",
    offeringSubType: "",
    priceSegment: "",
    plannedCustomersFirstYear: "",
    plannedCustomersPeriod: "",
    plannedAvgCheck: "",
    requesterRole: "",
    capacityLimit: "",
    capacityValue: "",
    purchaseFrequency: "",
    targetAudience: "",
    competitors: "",
  };

  const [formData, setFormData] = useState<FormData>(defaultFormData);
  // [17.10 · owner] digital product (a digital type is among the selected) — "How often a typical customer buys" is hidden
  const isDigitalForm = formData.productTypes.some((t) => DIGITAL_PRODUCT_TYPES.includes(t));

  const [researchId, setResearchId] = useState<string | null>(null);
  const [researchStatus, setResearchStatus] = useState<ResearchStatus | null>(
    null
  );
  const [researchReport, setResearchReport] = useState<ResearchReport | null>(
    null
  );
  const [enhancedReport, setEnhancedReport] =
    useState<EnhancedResearchReport | null>(null);
  const [activeSection, setActiveSection] = useState<string>("executive");
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationIssue[]>([]);
  const [validationWarnings, setValidationWarnings] = useState<ValidationIssue[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // [06.11 · owner] interpretation before launch: button disabled with a spinner; then the object confirmation window
  const [isInterpreting, setIsInterpreting] = useState(false);
  // [07.11 · владелец] чекбокс «я указал всё» → объект подтверждён → старт разблокирован; правка полей — сброс
  const [objectChecked, setObjectChecked] = useState(false);
  const [objectConfirmed, setObjectConfirmed] = useState<ResearchObjectOption | null>(null);
  const [objectFailed, setObjectFailed] = useState(false);
  const [objectSig, setObjectSig] = useState<string | null>(null);
  useEffect(() => {
    if (objectSig && JSON.stringify(formData) !== objectSig) {
      setObjectConfirmed(null);
      setObjectFailed(false);
      setObjectChecked(false);
      setObjectSig(null);
      setChannelOwner(null);
    }
  }, [formData, objectSig]);
  const [objectChoice, setObjectChoice] = useState<{
    requestData: Record<string, unknown>;
    industryStr: string;
    options: ResearchObjectOption[];
    selected: number; // option index; -1 — «own variant»
    custom: string;
    busy: boolean;
    error: string | null;
    note: string | null;
    creator: boolean;
    owner: "" | "person" | "organization";
  } | null>(null);
  // [02.12 · владелец «а»] группа К: ответ окна «кто ведёт канал» → channel_owner запроса
  const [channelOwner, setChannelOwner] = useState<"person" | "organization" | null>(null);
  const [isResearchPaused, setIsResearchPaused] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const isCompletedView = Boolean(enhancedReport || researchReport);

  const buildCompletionSubtitle = () => {
    const productName =
      enhancedReport?.product_name || formData.productName || "Market research report";
    const industry = (enhancedReport?.industry || "").trim();
    const location =
      enhancedReport?.location ||
      [formData.region, formData.country].filter(Boolean).join(", ");
    // Короткий subtitle: только название • отрасль • локация
    return [productName, industry, location].filter(Boolean).join(" • ");
  };

  // 2–3 строки из executive summary для отображения на странице результатов
  const buildExecutiveSummaryPreview = (): string[] => {
    const es = enhancedReport?.executive_summary;
    if (!es) return [];
    const lines: string[] = [];
    if (es.market_opportunity_summary) {
      lines.push(es.market_opportunity_summary);
    }
    if (es.key_findings?.length) {
      lines.push(...es.key_findings.slice(0, 2));
    }
    return lines.slice(0, 3);
  };

  // Таймер и метрики исследования
  const [researchStartTime, setResearchStartTime] = useState<number | null>(
    null
  );
  const [researchDuration, setResearchDuration] = useState<{
    minutes: number;
    seconds: number;
  } | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const elapsedTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Health status state
  const [healthStatus, setHealthStatus] = useState<any>(null);
  const [healthUnreachable, setHealthUnreachable] = useState(false);
  const [healthExpanded, setHealthExpanded] = useState(false);
  const [isLoadingHealth, setIsLoadingHealth] = useState(true);
  const [isRefreshingHealth, setIsRefreshingHealth] = useState(false);
  const [healthSlow, setHealthSlow] = useState(false);
  const healthInFlightRef = useRef(false);
  const [downloadingFormat, setDownloadingFormat] = useState<"docx" | "pdf" | null>(null);

  // Ref для хранения polling interval
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const pollingTokenRef = useRef<string | null>(null);
  const isResearchPausedRef = useRef<boolean>(false);

  // Автофокус на первое поле формы и предотвращение автоскролла
  useEffect(() => {
    // Скроллим страницу в начало
    window.scrollTo(0, 0);

    // Устанавливаем фокус на первое поле формы
    if (productNameInputRef.current) {
      productNameInputRef.current.focus();
    }

    // Cleanup: очистка polling interval при unmount
    return () => {
      if (pollingIntervalRef.current) {
        console.log("[Market Research] Cleaning up polling interval on unmount");
        clearTimeout(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
      pollingTokenRef.current = null;
    };
  }, []);

  useEffect(() => {
    try {
      const savedRaw = localStorage.getItem(LAST_REQUEST_FORM_DATA_KEY);
      if (!savedRaw) return;

      const saved = JSON.parse(savedRaw) as FormData;
      if (saved && typeof saved === "object") {
        setFormData((prev) => ({ ...prev, ...saved }));
      }
    } catch (e) {
      console.warn("Не удалось восстановить данные последнего запроса:", e);
    }
  }, []);

  // [ТЗ-5.2] Reconnect to an in-flight / completed research after a tab close or reload.
  // The backend job persists in Redis and is reachable by research_id; we only kept the handle
  // in React state before, so closing the tab lost a running job. On mount we resolve the saved
  // handle: completed → fetch the report; in_progress/pending → resume the waiting UI + polling;
  // failed/404 → drop the handle. Fully fail-safe: any error leaves the form usable, no crash.
  useEffect(() => {
    const active = loadActiveResearch();
    if (!active?.research_id) return;
    let cancelled = false;
    (async () => {
      try {
        const resp = await marketResearchFetch(`${API_BASE}/api/v1/research/${active.research_id}`, {
          cache: "no-store",
          headers: { "Cache-Control": "no-cache, no-store, must-revalidate", Pragma: "no-cache" },
        });
        if (cancelled) return;
        if (!resp.ok) {
          if (resp.status === 404) clearActiveResearch(); // gone (dyno wiped in-memory, no Redis) → forget
          return;
        }
        const status: ResearchStatus = await resp.json();
        if (cancelled) return;
        console.log(
          `[ТЗ-5.2] Reconnected to research ${active.research_id} — status=${status.status}`
        );
        setResearchId(active.research_id);
        setResearchStatus(status);
        if (active.startedAt) setResearchStartTime(active.startedAt);

        if (status.status === "completed") {
          await fetchResearchReport(active.research_id);
        } else if (status.status === "failed") {
          clearActiveResearch();
          setError(
            `Research failed: ${
              status.error || status.current_stage || "Unknown error"
            }`
          );
        } else {
          // in_progress / pending → restore the waiting UX (timer + spinner) and resume polling
          setIsSubmitting(true);
          if (active.startedAt) {
            setElapsedSeconds(Math.floor((Date.now() - active.startedAt) / 1000));
            if (elapsedTimerRef.current) clearInterval(elapsedTimerRef.current);
            elapsedTimerRef.current = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
          }
          pollResearchStatus(active.research_id);
        }
      } catch (e) {
        console.warn("[ТЗ-5.2] reconnect skipped (non-fatal):", e);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchHealthStatus = async (manualRefresh = false) => {
    // while the service wakes up an answer takes up to ~20 s — frequent polling must not pile up parallel requests
    if (healthInFlightRef.current && !manualRefresh) return;
    healthInFlightRef.current = true;
    try {
      if (manualRefresh) {
        setIsRefreshingHealth(true);
      }
      // HARDCODED FOR NOW - env var not working
      const healthApiBaseUrl = API_BASE;
      // [28.11] the refresh button asks past the service cache (fresh=1); regular polling shares one result for 60 s
      const healthUrl = `${healthApiBaseUrl}/api/v1/agents/health${manualRefresh ? "?fresh=1" : ""}`;
      console.log("[Health Check] Fetching from:", healthUrl);
      const response = await fetch(healthUrl);

      if (response.ok) {
        const data = await response.json();
        console.log("[Health Check] ✅ Data received:", data);
        setHealthStatus(data);
        setHealthUnreachable(false);
        console.log("[Health Check] State updated, isLoading will be set to false");
      } else {
        console.error("[Health Check] Failed to fetch health status:", response.status);
        setHealthUnreachable(true);
      }
    } catch (error) {
      console.error("[Health Check] Error fetching health status:", error);
      setHealthUnreachable(true);
    } finally {
      healthInFlightRef.current = false;
      setIsLoadingHealth(false);
      if (manualRefresh) {
        setIsRefreshingHealth(false);
      }
      console.log("[Health Check] isLoadingHealth set to false");
    }
  };

  // [03.11 · owner В6] beta quality-check status of the product type — BEFORE the run; the same list as the report cover
  // (MRS app/data/beta_type_status.json). No answer (older service, failure) → no notes, the form works as before.
  type TypeStatusEntry = { status: string; text_ru: string; text_en: string };
  const [typeStatus, setTypeStatus] = useState<{ types: Record<string, TypeStatusEntry>; default: TypeStatusEntry } | null>(null);
  useEffect(() => {
    fetch(`${API_BASE}/api/v1/research/type-status`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && d.types && d.default) setTypeStatus(d); })
      .catch(() => {});
  }, []);
  // [08.11 · owner «the average check — take it from the location by the rules»] the check field's currency = the currency the
  // backend reads the check in (resolve_currency: a global market → $, a local one → the country's currency). No answer —
  // no symbol, the text «in the report currency» stays.
  const [checkCurrency, setCheckCurrency] = useState<{ code: string; symbol: string } | null>(null);
  useEffect(() => {
    const q = new URLSearchParams({ country: formData.country, region: formData.region, localization: formData.localization });
    let alive = true;
    fetch(`${API_BASE}/api/v1/research/currency?${q}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (alive) setCheckCurrency(d && d.known ? { code: d.code, symbol: d.symbol } : null); })
      .catch(() => { if (alive) setCheckCurrency(null); });
    return () => { alive = false; };
  }, [formData.country, formData.region, formData.localization]);

  const typeStatusNotes = typeStatus
    ? formData.productTypes
        .map((t) => ({ t, s: typeStatus.types[t] || typeStatus.default }))
        .filter((x) => x.s.status !== "checked" && x.s.text_en)
    : [];

  // [25.10 · «Г»] the search agent is waking up after idle (the backend sends warming_up) — not a failure
  const healthWarmingUp = !!healthStatus && !healthStatus.all_ready && healthStatus.warming_up === true;

  // [28.11 · owner «if not all services are reachable — do not let the fields be filled in»] one readiness of the service
  // (readiness: ready / warming / blocked + RU/EN reasons). Until «ready» (or when the service does not answer) the form fields
  // are locked, not only the start button. Not locked while a research runs or is paused. An old service without readiness —
  // by all_ready.
  const readiness = healthStatus?.readiness;
  const readinessBlocking: string[] = (readiness?.blocking || []).map((b: { en: string }) => b.en);
  const readinessWarming: string[] = (readiness?.warming || []).map((w: { en: string }) => w.en);
  const readinessNotes: string[] = healthStatus?.all_ready
    ? (readiness?.warnings || [])
        .filter((w: { applies_to?: string }) => w.applies_to !== "physical" || !isDigitalForm)
        .map((w: { en: string }) => w.en)
    : [];
  const formLocked = !isSubmitting && !isResearchPaused
    && (isLoadingHealth || healthUnreachable || !healthStatus || !healthStatus.all_ready);

  // Load health status on mount
  useEffect(() => {
    console.log("[Health Check] Component mounted, starting fetch...");
    fetchHealthStatus(false);
  }, []);

  // Refresh every 30 seconds; every 5 seconds while the service is waking up
  useEffect(() => {
    // [27.11 · owner «снизить потребление часов»] the readiness check ran every 30 s for as long as the page was open — an open
    // tab kept the research backend AND its search agent awake for hours (prod 27.11: 215 checks in 3.5 h, MRS up 9 h, DRA 15 h,
    // ≈ 1 Eco hour per hour of a forgotten tab). Now: only while the tab is visible and only until the system is ready; the start
    // button re-checks readiness anyway.
    if (healthStatus?.all_ready) return;
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      fetchHealthStatus(false);
    }, healthWarmingUp ? 5000 : 30000);
    return () => clearInterval(interval);
  }, [healthWarmingUp, healthStatus?.all_ready]);

  // a tab brought back to the screen re-checks once (the backend may have fallen asleep meanwhile)
  useEffect(() => {
    const onVisible = () => { if (!document.hidden) fetchHealthStatus(false); };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  // the «starting» message from a pressed button goes away by itself once the system is ready
  useEffect(() => {
    if (healthStatus?.all_ready) setError((e) => (e === WARMING_UP_MESSAGE ? null : e));
  }, [healthStatus?.all_ready]);

  // First check longer than 5 s — the service is waking up after idle (up to ~20 s); explain the wait
  useEffect(() => {
    if (!isLoadingHealth) return;
    const timer = setTimeout(() => setHealthSlow(true), 5000);
    return () => clearTimeout(timer);
  }, [isLoadingHealth]);

  // Watchdog: if polling missed transition to completed, force-sync by research_id.
  useEffect(() => {
    if (!researchId || enhancedReport || researchReport || isResearchPaused) return;
    if (!isSubmitting && researchStatus?.status !== "in_progress" && researchStatus?.status !== "pending") return;

    const apiBaseUrl = API_BASE;
    const watchdog = setInterval(async () => {
      try {
        const response = await marketResearchFetch(`${apiBaseUrl}/api/v1/research/${researchId}`, {
          cache: "no-store",
          headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            Pragma: "no-cache",
          },
        });
        if (!response.ok) return;
        const status: ResearchStatus = await response.json();
        setResearchStatus(status);

        if (status.status === "completed") {
          if (pollingIntervalRef.current) {
            clearTimeout(pollingIntervalRef.current);
            pollingIntervalRef.current = null;
          }
          pollingTokenRef.current = null;
          setIsSubmitting(false);
          await fetchResearchReport(researchId);
        } else if (status.status === "failed") {
          setIsSubmitting(false);
          setIsResearchPaused(false);
          clearActiveResearch(); // [ТЗ-5.2] failed run must not be reconnected on next mount
          setError(
            `Research failed: ${
              status.error || status.current_stage || "Unknown error"
            }`
          );
        }
      } catch {
        // ignore watchdog errors; main polling handles retries/logging
      }
    }, 10000);

    return () => clearInterval(watchdog);
  }, [researchId, enhancedReport, researchReport, isSubmitting, isResearchPaused, researchStatus?.status]);

  const productTypeToIndustry: Record<ProductType, string> = {
    retail_fmcg: "Retail & FMCG",
    fashion_apparel: "Fashion & Apparel",
    electronics: "Electronics & Gadget Stores",
    food_beverage: "Food & Beverage",
    digital_apps: "Digital Apps",
    manufacturing: "Manufacturing",
    wholesale_trade: "Wholesale Trade",
    corporate_solutions: "Corporate Solutions",
    business_tech: "Business Technology",
    marketplace: "Marketplace / Platform",
    p2p_platform: "P2P Platform",
    saas_b2b: "B2B SaaS / Online Service for Business",
    saas_b2c: "B2C SaaS / Online Service for Individuals",
    cloud_platform: "Cloud Platform",
    industrial_equipment: "Industrial Equipment",
    logistics: "Logistics",
    construction: "Construction & Contractors",
    energy: "Energy",
    agriculture: "Agriculture",
    consulting: "Consulting",
    healthcare: "Healthcare & Clinics",
    education: "Education",
    tourism_hospitality: "Tourism & Hospitality",
    financial_services: "Financial Services",
    horeca: "HoReCa",
    professional_services: "Professional Services",
    wellness_fitness: "Fitness & Wellness",
    beauty_personal_care: "Beauty & Personal Care",
    home_services: "Home Services: cleaning, repairs, household",
    legal_services: "Legal Services",
    pet_services: "Pet Supplies & Veterinary",
    entertainment_media: "Entertainment & Media (online)",
    real_estate: "Real Estate",
    transport_mobility: "Transport: taxi, carsharing, mobility",
    auto_services: "Auto Service & Car Care",
    electronics_repair: "Electronics Repair & Service Centers",
    clothing_repair: "Tailoring & Clothing Repair",
    event_services: "Event Management",
    furniture_interior: "Furniture, Interior & Decor",
    pharmacy_optics: "Pharmacy & Optics",
    pet_grooming: "Pet Grooming Studio",
    childcare: "Childcare Centers & Kindergartens",
    photography_studio: "Photo & Video Studios",
    car_dealership: "Car Dealerships & Auto Markets",
    coworking: "Coworking & Office Rental",
    other: "Other",
  };

  const offeringTypeOptions = [
    { value: "product" as OfferingType, label: "Product", desc: "Physical or digital good" },
    { value: "service" as OfferingType, label: "Service", desc: "Hourly, one-time or subscription" },
    { value: "hybrid" as OfferingType, label: "Hybrid", desc: "Product + service (café, clinic)" },
  ];

  const offeringSubTypeOptions: Record<OfferingType, { value: OfferingSubType; label: string }[]> = {
    product: [
      { value: "physical", label: "Physical product" },
      { value: "digital", label: "Digital product" },
    ],
    service: [
      { value: "one_time", label: "One-time service" },
      { value: "subscription", label: "Subscription / membership" },
      { value: "hourly", label: "Hourly rate" },
    ],
    hybrid: [
      { value: "product_plus_service", label: "Product + support" },
    ],
  };

  const capacityLimitOptions = [
    { value: "seats", label: "Seats", unit: "seats", hint: "café, restaurant, venue" },
    { value: "workplaces", label: "Work positions", unit: "positions", hint: "specialists, bays, chairs, couriers" },
    { value: "floor_area", label: "Retail floor area", unit: "sq m", hint: "shop, showroom" },
    { value: "production_output", label: "Production capacity", unit: "units per month", hint: "manufacturing" },
    { value: "deals_per_month", label: "Deals or projects", unit: "per month", hint: "real estate, B2B projects" },
    { value: "none", label: "Nothing physical", unit: "", hint: "demand is the only limit — digital products" },
  ];
  const priceSegmentOptions = [
    { value: "budget" as PriceSegment, label: "Budget", desc: "Mass-market, low price segment" },
    { value: "mid" as PriceSegment, label: "Mid", desc: "Mid price segment" },
    { value: "premium" as PriceSegment, label: "Premium", desc: "Premium & luxury" },
  ];

  const businessTypeOptions = [
    {
      value: "B2C" as BusinessType,
      label: "B2C — Business to consumers (retail, FMCG, fashion)",
    },
    {
      value: "B2B" as BusinessType,
      label: "B2B — Business to business (manufacturing, corporate solutions)",
    },
    {
      value: "B2B2C" as BusinessType,
      label: "B2B2C — Through business to consumers",
    },
    {
      value: "C2C" as BusinessType,
      label: "C2C — Consumer to consumer (platforms, marketplaces)",
    },
    {
      value: "D2C" as BusinessType,
      label: "D2C — Direct to consumer (brands directly)",
    },
  ];

  const productTypeOptions: { value: ProductType; label: string; category: string }[] = [
    // HoReCa & Food
    { value: "horeca",              label: "HoReCa (cafés, restaurants, bars, hotels)", category: "HoReCa & Food" },
    { value: "tourism_hospitality", label: "Tourism & hospitality",                  category: "HoReCa & Food" },
    { value: "food_beverage",       label: "Food & beverages (production/sales)",     category: "HoReCa & Food" },
    // Repair & Service
    { value: "auto_services",       label: "Auto service, car wash, tire service",    category: "Repair & Service" },
    { value: "electronics_repair",  label: "Electronics repair (phones, laptops, appliances)", category: "Repair & Service" },
    { value: "home_services",       label: "Home & household (cleaning, household services, couriers)", category: "Repair & Service" },
    { value: "clothing_repair",     label: "Tailoring, clothing & shoe repair",       category: "Repair & Service" },
    // Retail & consumer goods
    { value: "retail_fmcg",         label: "Retail & FMCG (stores, supermarkets)",    category: "Retail" },
    { value: "fashion_apparel",     label: "Fashion & apparel",                       category: "Retail" },
    { value: "electronics",         label: "Electronics & gadget stores",             category: "Retail" },
    { value: "furniture_interior",  label: "Furniture, interior & decor",             category: "Retail" },
    { value: "pharmacy_optics",     label: "Pharmacy, optics, medical goods",         category: "Retail" },
    // Health & Beauty
    { value: "wellness_fitness",    label: "Fitness, yoga, wellness, spa",            category: "Health & Beauty" },
    { value: "beauty_personal_care",label: "Beauty salons, barbershops, nails",       category: "Health & Beauty" },
    { value: "healthcare",          label: "Medical clinics & diagnostics",           category: "Health & Beauty" },
    { value: "pet_services",        label: "Pet shops & veterinary",                  category: "Health & Beauty" },
    { value: "pet_grooming",        label: "Pet grooming studio (grooming & pet care)", category: "Health & Beauty" },
    // Education & professional services
    { value: "education",           label: "Education & online learning",             category: "Education & Services" },
    { value: "childcare",           label: "Childcare centers, development clubs, private kindergartens", category: "Education & Services" },
    { value: "consulting",          label: "Consulting (personal services)",          category: "Education & Services" },
    { value: "professional_services",label: "Agencies & outsourcing (marketing, HR, accounting)", category: "Education & Services" },
    { value: "legal_services",      label: "Legal services",                          category: "Education & Services" },
    { value: "event_services",      label: "Event management & agencies",             category: "Education & Services" },
    { value: "photography_studio",  label: "Photo & video studios",                   category: "Education & Services" },
    { value: "coworking",           label: "Coworking & office rental",               category: "Education & Services" },
    // Real estate & construction
    { value: "real_estate",         label: "Real estate (agencies, PropTech)",        category: "Real Estate & Construction" },
    { value: "construction",        label: "Construction & renovation",               category: "Real Estate & Construction" },
    { value: "car_dealership",      label: "Car dealerships & auto markets",          category: "Real Estate & Construction" },
    // Digital products & SaaS
    { value: "digital_apps",        label: "Mobile & web apps (B2C)",                 category: "Digital Products" },
    { value: "saas_b2b",            label: "B2B SaaS / online services for business", category: "Digital Products" },
    { value: "saas_b2c",            label: "B2C SaaS / online services for individuals", category: "Digital Products" },
    { value: "cloud_platform",      label: "Cloud platform / infrastructure",         category: "Digital Products" },
    { value: "marketplace",         label: "Marketplace / aggregator",                category: "Digital Products" },
    { value: "p2p_platform",        label: "P2P platform",                            category: "Digital Products" },
    { value: "entertainment_media", label: "Entertainment, media, streaming (online)", category: "Digital Products" },
    // B2B & industry
    { value: "manufacturing",       label: "Manufacturing",                           category: "B2B & Industry" },
    { value: "wholesale_trade",     label: "Wholesale trade",                         category: "B2B & Industry" },
    { value: "corporate_solutions", label: "Corporate solutions",                     category: "B2B & Industry" },
    { value: "business_tech",       label: "Business technology",                     category: "B2B & Industry" },
    { value: "industrial_equipment",label: "Industrial equipment",                    category: "B2B & Industry" },
    { value: "logistics",           label: "Logistics & delivery",                    category: "B2B & Industry" },
    { value: "transport_mobility",  label: "Transport: taxi, carsharing, mobility",   category: "B2B & Industry" },
    { value: "energy",              label: "Energy",                                  category: "B2B & Industry" },
    { value: "agriculture",         label: "Agriculture",                             category: "B2B & Industry" },
    // Finance
    { value: "financial_services",  label: "Financial services & insurance",          category: "Finance" },
    // General
    { value: "other",               label: "Other",                                   category: "Other" },
  ];

  // Grouped structure for the multi-select panel
  // [17.10 · owner: testers get the digital version only] beta: digital types only (the same list the service routes as digital);
  // lift after the beta — DIGITAL_ONLY_BETA = false
  const productTypesByCategory = productTypeOptions
    .filter((o) => !DIGITAL_ONLY_BETA || DIGITAL_PRODUCT_TYPES.includes(o.value))
    .reduce<Record<string, typeof productTypeOptions>>(
    (acc, opt) => {
      if (!acc[opt.category]) acc[opt.category] = [];
      acc[opt.category].push(opt);
      return acc;
    },
    {}
  );

  const localizationOptions = [
    { value: "local" as Localization, label: "Local market" },
    { value: "global" as Localization, label: "Global market" },
  ];

  // [16.12 · владелец «да А» — режим профессионала, шаг 1] для кого исследование (план 19.11: замерить долю профессионалов)
  const requesterRoleOptions: { value: Exclude<RequesterRole, "">; label: string }[] = [
    { value: "self", label: "For my own business" },
    { value: "client", label: "For a client (I am a marketer, consultant or economist)" },
    { value: "investor", label: "For an investor or a bank" },
    { value: "study", label: "For studies" },
  ];

  const researchGoalOptions = [
    { value: "market_entry" as ResearchGoal, label: "Market entry" },
    {
      value: "product_testing" as ResearchGoal,
      label: "Product testing",
    },
    {
      value: "competitive_analysis" as ResearchGoal,
      label: "Competitive analysis",
    },
    {
      value: "target_audience" as ResearchGoal,
      label: "Target audience analysis",
    },
    {
      value: "pricing_research" as ResearchGoal,
      label: "Pricing research",
    },
    { value: "brand_awareness" as ResearchGoal, label: "Brand awareness" },
  ];

  // [16.12 · владелец «пользователь отмечает (для кого), при профессиональном подходе — скачать / загрузить бриф»] бриф клиента →
  // поля формы (MRS /research/brief/parse: два прочтения модели, в форму — совпавшее и только из вариантов этой формы); файл не хранится
  // [17.12 · владелец «опция брифа для банка / инвестора — правильно?»] только «для клиента»: владелец, готовящий бумаги для банка,
  // заполняет форму о своём бизнесе; экономист, делающий ТЭО для клиента, — «для клиента»
  const isProRole = formData.requesterRole === "client";
  const [briefPasteOpen, setBriefPasteOpen] = useState(false);
  const [briefBusy, setBriefBusy] = useState(false);
  const [briefText, setBriefText] = useState("");
  const [briefResult, setBriefResult] = useState<{ ok: boolean; filled: string[]; missing: string[]; note: string } | null>(null);
  const BRIEF_LABELS: Record<string, string> = { product_name: "name", product_description: "what it sells", country: "country", region: "city", business_type: "business type", product_type: "industry", localization: "market", research_goals: "goals", offering_type: "offering type", offering_sub_type: "how you sell", price_segment: "price segment", capacity_limit: "capacity limit", capacity_value: "capacity (number)", purchase_frequency_per_month: "purchase frequency", planned_customers_value: "number of customers", planned_customers_period: "customers period", planned_avg_check: "average check", target_audience_description: "target audience", competitors: "competitors" };
  const BRIEF_REQUIRED = ["product_name", "product_description", "business_type", "product_type", "localization", "country", "offering_type", "research_goals"];
  const briefOptions = () => {
    const pick = (arr: { value: string; label: string }[]) => arr.map(({ value, label }) => ({ value, label }));
    return {
      product_type: pick(productTypeOptions), business_type: pick(businessTypeOptions), localization: pick(localizationOptions),
      offering_type: pick(offeringTypeOptions), offering_sub_type: pick(Object.values(offeringSubTypeOptions).flat()),
      price_segment: pick(priceSegmentOptions), capacity_limit: pick(capacityLimitOptions),
      planned_customers_period: [{ value: "day", label: "per day" }, { value: "month", label: "per month" }, { value: "year", label: "per year" }], research_goals: pick(researchGoalOptions),
    };
  };
  const applyBrief = async (file: File | null) => {
    setBriefBusy(true);
    setBriefResult(null);
    try {
      let body: Record<string, unknown> = { options: briefOptions() };
      if (file) {
        const b64 = await new Promise<string>((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result).split(",")[1] || "");
          r.onerror = () => reject(r.error);
          r.readAsDataURL(file);
        });
        body = { ...body, filename: file.name, content_b64: b64 };
      } else {
        body = { ...body, text: briefText };
      }
      const resp = await fetch(`${API_BASE}/api/v1/research/brief/parse`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setBriefResult({ ok: false, filled: [], missing: [], note: data?.detail?.error_en || `Brief parsing error: HTTP ${resp.status}` });
        return;
      }
      if (!data.looks_like_brief) {
        setBriefResult({ ok: false, filled: [], missing: [], note: "The text does not look like a business brief — the form fields were not changed." });
        return;
      }
      const f = (data.fields || {}) as Record<string, any>;
      const s = (v: unknown) => (v === undefined || v === null ? undefined : String(v));
      setFormData((prev) => ({
        ...prev,
        ...(f.product_name ? { productName: f.product_name } : {}),
        ...(f.product_description ? { productDescription: f.product_description } : {}),
        ...(f.country ? { country: f.country } : {}),
        ...(f.region ? { region: f.region } : {}),
        ...(f.business_type ? { businessTypes: [f.business_type as BusinessType] } : {}),
        ...(f.product_type ? { productTypes: [f.product_type as ProductType] } : {}),
        ...(f.localization ? { localization: f.localization as Localization } : {}),
        ...(Array.isArray(f.research_goals) && f.research_goals.length ? { researchGoals: f.research_goals as ResearchGoal[] } : {}),
        ...(f.offering_type ? { offeringType: f.offering_type as OfferingType } : {}),
        ...(f.offering_sub_type ? { offeringSubType: f.offering_sub_type as OfferingSubType } : {}),
        ...(f.price_segment ? { priceSegment: f.price_segment as PriceSegment } : {}),
        ...(f.capacity_limit ? { capacityLimit: f.capacity_limit } : {}),
        ...(f.capacity_value !== undefined ? { capacityValue: s(f.capacity_value) as string } : {}),
        ...(f.purchase_frequency_per_month !== undefined ? { purchaseFrequency: s(f.purchase_frequency_per_month) as string } : {}),
        ...(f.planned_customers_value !== undefined ? { plannedCustomersFirstYear: s(f.planned_customers_value) as string,
            plannedCustomersPeriod: s(f.planned_customers_period) || prev.plannedCustomersPeriod } : {}),
        ...(f.planned_avg_check !== undefined ? { plannedAvgCheck: s(f.planned_avg_check) as string } : {}),
        ...(f.target_audience_description ? { targetAudience: f.target_audience_description } : {}),
        ...(Array.isArray(f.competitors) && f.competitors.length ? { competitors: f.competitors.join(", ") } : {}),
      }));
      setBriefResult({
        ok: true,
        filled: Object.keys(f).map((k) => BRIEF_LABELS[k] || k),
        missing: BRIEF_REQUIRED.filter((k) => !(k in f)).map((k) => BRIEF_LABELS[k] || k),
        note: Array.isArray(data.disagreed) && data.disagreed.length ? "Some answers in the brief are ambiguous — those fields are left empty." : "",
      });
    } catch {
      setBriefResult({ ok: false, filled: [], missing: [], note: "Brief parsing is unavailable right now — fill in the fields manually." });
    } finally {
      setBriefBusy(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleButtonSelect = (field: keyof FormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleBusinessTypeToggle = (type: BusinessType) => {
    setFormData((prev) => ({
      ...prev,
      businessTypes: prev.businessTypes.includes(type)
        ? prev.businessTypes.filter((t) => t !== type)
        : [...prev.businessTypes, type],
    }));
  };

  const handleProductTypeToggle = (type: ProductType) => {
    setFormData((prev) => ({
      ...prev,
      productTypes: prev.productTypes.includes(type)
        ? prev.productTypes.filter((t) => t !== type)
        : [...prev.productTypes, type],
    }));
  };

  const handleGoalToggle = (goal: ResearchGoal) => {
    setFormData((prev) => ({
      ...prev,
      researchGoals: prev.researchGoals.includes(goal)
        ? prev.researchGoals.filter((g) => g !== goal)
        : [...prev.researchGoals, goal],
    }));
  };

  // Google long-name → frontend COUNTRIES value (only known divergences).
  const normalizeCountryValue = (name: string): string => {
    const aliases: Record<string, string> = {
      "United States": "USA",
      "United Kingdom": "UK",
      "United Arab Emirates": "UAE",
      Czechia: "Czech Republic",
    };
    const mapped = aliases[name] || name;
    return COUNTRIES.some((c) => c.value === mapped) ? mapped : name;
  };

  // Apply a one-click validation fix to the form, then let the user resubmit.
  const handleApplyValidationAction = (action: ValidationAction) => {
    const key =
      action.field === "country" ? "country" : action.field === "region" ? "region" : null;
    if (!key) return;
    let value = action.type === "clear_field" ? "" : action.value || "";
    if (key === "country" && value) value = normalizeCountryValue(value);
    setFormData((prev) => ({ ...prev, [key]: value }));
    setValidationErrors([]);
  };

  // --- Required-field validation helpers (clear per-field feedback) ---
  const getMissingRequiredFields = (): { key: string; label: string }[] => {
    const missing: { key: string; label: string }[] = [];
    if (!formData.productName.trim()) missing.push({ key: "productName", label: "Product or service name" });
    if (!formData.productDescription.trim()) missing.push({ key: "productDescription", label: "Description" });
    if (!formData.country) missing.push({ key: "country", label: "Country" });
    if (formData.businessTypes.length === 0) missing.push({ key: "businessTypes", label: "Business type" });
    if (formData.productTypes.length === 0) missing.push({ key: "productTypes", label: "Product or service type" });
    if (!formData.localization) missing.push({ key: "localization", label: "Market localization" });
    if (!formData.requesterRole) missing.push({ key: "requesterRole", label: "Who the research is for" });
    if (formData.researchGoals.length === 0) missing.push({ key: "researchGoals", label: "Research goals" });
    // Offering type + sub-type are REQUIRED — they carry the price-unit signal (subscription / one-off /
    // hourly) that routes pricing acquisition (and the planmaster financial model) from real user input.
    if (!formData.offeringType) missing.push({ key: "offeringType", label: "Offering type" });
    if (formData.offeringType && !formData.offeringSubType)
      missing.push({ key: "offeringSubType", label: "Offering sub-type" });
    // Scale of the customer's own plan — REQUIRED. It is the N in the bottom-up SOM
    // (measured ARPU x N). Without it the service falls back to a service-side constant,
    // and the reachable-share figure stops being the customer's own.
    if (!formData.capacityLimit)
      missing.push({ key: "capacityLimit", label: "Choose what limits your throughput" });
    if (formData.capacityLimit && formData.capacityLimit !== "none"
        && !/^[1-9][0-9]{0,7}$/.test(formData.capacityValue.trim()))
      missing.push({ key: "capacityValue", label: "Enter a number — without it we cannot size your potential" });
    // [17.10 · owner, option A2] "customers per day" is optional: empty — SOM "not measured", the service does not guess the number
    return missing;
  };
  // Red outline shown only after a submit attempt, auto-clears once the field is filled.
  const requiredFieldStyle = (isEmpty: boolean): React.CSSProperties | undefined =>
    submitAttempted && isEmpty
      ? { outline: "2px solid #ef4444", outlineOffset: "2px", borderRadius: "8px" }
      : undefined;
  const fieldErrorTextStyle: React.CSSProperties = {
    display: "block",
    marginTop: "0.35rem",
    fontSize: "0.8rem",
    color: "#ef4444",
  };

  // [07.11 · владелец] поля запроса — ОДНА сборка: разбор объекта до старта и сам старт
  const buildRequestData = () => {
    // Parse competitors string → array
    const competitorsList = formData.competitors
      ? formData.competitors.split(",").map((c) => c.trim()).filter(Boolean)
      : undefined;

    // [р.13 · 2026-09-25 · владелец] Если отмечено несколько типов и среди них есть ЦИФРОВОЙ — отправляем
    // цифровой, а не первый по клику. Живой прогон res_ac1ee3ebcbb2: пользователь выбрал «Образование и
    // онлайн-обучение» и «B2C SaaS», первым кликнул образование → в сервис ушёл `education`, тот счёл кейс
    // ФИЗИЧЕСКИМ, пошёл в Google Places (0 результатов) и выродил тему до «education market».
    // Порядок клика не должен решать маршрут исследования.
    const primaryProductType =
      formData.productTypes.find((t) => DIGITAL_PRODUCT_TYPES.includes(t)) ?? formData.productTypes[0];
    const industryStr = productTypeToIndustry[primaryProductType] ?? primaryProductType;

    // Build ResearchRequest directly — no onboarding mapper indirection.
    // Built once: used for both pre-flight validation and submission.
    const requestData: Record<string, unknown> = {
      product_name: formData.productName,
      product_description: formData.productDescription,
      country: formData.country,
      ...(formData.region ? { region: formData.region } : {}),
      // business_type: API expects single value; take first selected
      business_type: formData.businessTypes[0],
      // product_type: same — take first selected
      product_type: primaryProductType,
      localization: formData.localization,
      industry: industryStr,
      research_goals: formData.researchGoals,
      // Report language — this is the EN page → English report
      report_language: "en",
      // Offering & pricing (optional — omit if not set)
      ...(formData.offeringType ? { offering_type: formData.offeringType } : {}),
      ...(formData.offeringSubType ? { offering_sub_type: formData.offeringSubType } : {}),
      ...(formData.priceSegment ? { price_segment: formData.priceSegment } : {}),
      ...(formData.capacityLimit ? { capacity_limit: formData.capacityLimit } : {}),
      ...(formData.capacityLimit !== "none" && /^[1-9][0-9]{0,7}$/.test(formData.capacityValue.trim())
        ? { capacity_value: parseInt(formData.capacityValue.trim(), 10) }
        : {}),
      // [17.10 · owner] hidden for digital products (subscription prices are already monthly) — and not sent
      ...(!isDigitalForm && /^[1-9][0-9]{0,7}$/.test(formData.purchaseFrequency.trim())
        ? { purchase_frequency_per_month: parseInt(formData.purchaseFrequency.trim(), 10) }
        : {}),
      // [13.10 · owner] daily scale: customers per working day in year one; the service scales it to a year
      // [29.10 · owner «3. yes»] digital — paying customers in the first year directly (no «× working days»)
      // [07.11 · владелец «МЕНЯЮ РЕШЕНИЕ»] число + период «день / месяц / год» у любого типа; пересчёт — в одном месте
      // сервиса (ResearchRequest._customers_period): день → в день, месяц ×12 → за год, год → за год
      ...(/^[1-9][0-9]{0,8}$/.test(formData.plannedCustomersFirstYear.trim())
        ? { planned_customers_value: parseInt(formData.plannedCustomersFirstYear.trim(), 10),
            planned_customers_period: formData.plannedCustomersPeriod || (isDigitalForm ? "year" : "day") }
        : {}),
      // [13.10 · владелец, путь 1] средний чек заказчика (местная валюта) — SOM, если чек рынка не измерен
      ...(/^[1-9][0-9]{0,6}$/.test(formData.plannedAvgCheck.trim())
        ? { planned_avg_check: parseInt(formData.plannedAvgCheck.trim(), 10) }
        : {}),
      // [16.12 · владелец «да А»] для кого исследование — замер доли профессионалов (план 19.11, шаг 2); в отчёте не меняет ничего
      ...(formData.requesterRole ? { requester_role: formData.requesterRole } : {}),
      // Optional extras
      ...(formData.targetAudience ? { target_audience_description: formData.targetAudience } : {}),
      ...(competitorsList && competitorsList.length > 0 ? { competitors: competitorsList } : {}),
    };
    return { requestData, industryStr };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);

    // Required-field validation BEFORE submitting — name exactly which fields are missing.
    const missingFields = getMissingRequiredFields();
    if (missingFields.length > 0) {
      setError(
        `Please fill in the required fields: ${missingFields.map((f) => f.label).join(", ")}.`,
      );
      productNameInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!privacyAccepted) {
      setError("Please confirm that you agree to the terms of service.");
      return;
    }
    setError(null);
    setValidationErrors([]);
    setValidationWarnings([]);
    // [06.11 · owner] readiness, field check and research-object interpretation come first; the research timer starts
    // only after confirmation in the window (15 minutes count from launch)
    // [07.11 · владелец] старт — только с подтверждённым объектом (или после сбоя разбора, пометка window_failed)
    if (!objectConfirmed && !objectFailed) {
      setError("Tick «I have provided everything I know about my business» and confirm the object of research.");
      return;
    }
    setIsSubmitting(true);
    console.log("[Market Research] Starting research submission...");
    console.log("[Market Research] Form data:", formData);

    // CRITICAL: Health check BEFORE starting research
    console.log("[HEALTH CHECK] Проверка всех компонентов системы перед запуском исследования...");
    // HARDCODED FOR NOW - env var not working
    const healthApiBaseUrl = API_BASE;

    try {
      // [28.11] right before the start — past the service cache: the state may have changed while the form was filled in
      const healthResponse = await fetch(`${healthApiBaseUrl}/api/v1/agents/health?fresh=1`);

      if (!healthResponse.ok) {
        throw new Error(`System health check failed: HTTP ${healthResponse.status}`);
      }

      const healthData = await healthResponse.json();
      console.log("[HEALTH CHECK] Ответ:", healthData);

      if (!healthData.all_ready && healthData.warming_up) {
        // [25.10 · «Г»] the search agent is waking up — not broken; the status bar re-checks every 5 s
        setHealthStatus(healthData);
        setError(WARMING_UP_MESSAGE);
        setIsSubmitting(false);
        setIsInterpreting(false);
        return;
      }

      if (!healthData.all_ready) {
        // [28.11] reasons from readiness in plain words; an old service without readiness — the old component list
        const reasons: string[] = (healthData.readiness?.blocking || []).map((b: { en: string }) => b.en);
        const failedComponents = reasons.length > 0
          ? reasons.join('\n')
          : (healthData.agents || [])
              .filter((agent: any) => !agent.ready && !agent.optional)
              .map((agent: any) => `${agent.name}: ${agent.error || 'offline'}`)
              .join('\n');
        setHealthStatus(healthData);

        setError(
          `Research cannot be started right now.\n\n` +
          `Not working:\n${failedComponents}\n\n` +
          `The fields you filled in stay in place — the form will open as soon as everything works.`
        );
        setIsSubmitting(false);
        setIsInterpreting(false);
        console.error("[HEALTH CHECK] System not ready:", failedComponents);
        return;
      }

      console.log("[HEALTH CHECK] ✓ Все критические компоненты готовы!");

    } catch (healthError) {
      console.error("[HEALTH CHECK] Error:", healthError);
      setError(
        `❌ Failed to check system readiness: ${healthError instanceof Error ? healthError.message : String(healthError)}\n\n` +
        `Make sure the Market Research Service is running on port 8005.`
      );
      setIsSubmitting(false);
      setIsInterpreting(false);
      return;
    }

    const { requestData, industryStr } = buildRequestData();

    // PRE-FLIGHT VALIDATION — coherence + injection gate BEFORE launching the
    // pipeline (no research started, no cost). Authoritative gate is also
    // enforced in /research/direct; this is for instant UX. On network failure
    // we proceed and let the backend gate decide.
    try {
      const validateResp = await marketResearchFetch(`${healthApiBaseUrl}/api/v1/research/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
      });
      if (validateResp.ok) {
        const verdict: ValidationResult = await validateResp.json();
        setValidationWarnings(verdict.warnings || []);
        if (!verdict.valid) {
          setValidationErrors(verdict.errors || []);
          if (elapsedTimerRef.current) {
            clearInterval(elapsedTimerRef.current);
            elapsedTimerRef.current = null;
          }
          setIsSubmitting(false);
          setIsInterpreting(false);
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
      }
    } catch (validationErr) {
      console.warn("[Validation] pre-flight skipped (backend gate is authoritative):", validationErr);
    }
    setValidationErrors([]);

    // [07.11 · владелец] объект подтверждён ДО старта (чекбокс + окно); сбой разбора — пометка window_failed
    await launchResearch(objectConfirmed
      ? { ...requestData, research_object: objectConfirmed, research_object_status: "confirmed",
          ...(channelOwner ? { channel_owner: channelOwner } : {}) }
      : { ...requestData, research_object_status: "window_failed" }, industryStr);
  };

  // [07.11 · владелец «да, чекбокс»] разбор объекта: чекбокс → разбор → окно; подтверждение разблокирует старт
  const runObjectInterpretation = async () => {
    const { requestData, industryStr } = buildRequestData();
    setIsInterpreting(true);
    setObjectFailed(false);
    setValidationErrors([]);
    let options: ResearchObjectOption[] = [];
    let note: string | null = null;
    let creator = false;
    let invalid = false;
    try {
      const interpResp = await marketResearchFetch(`${API_BASE}/api/v1/research/interpret`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request: requestData }),
      });
      if (interpResp.ok) {
        const interp: InterpretResult = await interpResp.json();
        if (interp.status === "invalid") {
          setValidationErrors(interp.errors || []);
          invalid = true;
        } else if (interp.status === "ok") {
          options = interp.interpretations || [];
          note = interp.service_note || null;
          creator = Boolean(interp.creator);
        }
      }
    } catch (interpErr) {
      console.warn("[ResearchObject] interpret failed:", interpErr);
    }
    setIsInterpreting(false);
    if (invalid) {
      setObjectChecked(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (options.length > 0) {
      setObjectChoice({ requestData, industryStr, options, selected: 0, custom: "", busy: false, error: null, note, creator, owner: "" });
      return;
    }
    setObjectFailed(true);   // сбой разбора — старт разблокирован, исследование с пометкой window_failed
    setObjectSig(JSON.stringify(formData));
  };

  // [06.11] object confirmation: the chosen option or an own variant (≤ 150 chars, parsed by the same model, no second window)
  const confirmResearchObject = async () => {
    if (!objectChoice) return;
    if (objectChoice.creator && !objectChoice.owner) {
      setObjectChoice({ ...objectChoice, error: "Choose who runs the channel." });
      return;
    }
    const custom = objectChoice.custom.trim();
    let chosen: ResearchObjectOption | null = null;
    if (objectChoice.selected === -1) {
      if (!custom) {
        setObjectChoice({ ...objectChoice, error: "Describe your own variant or choose an option above." });
        return;
      }
      setObjectChoice({ ...objectChoice, busy: true, error: null });
      try {
        const r = await marketResearchFetch(`${API_BASE}/api/v1/research/interpret`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ request: objectChoice.requestData, custom_text: custom }),
        });
        const interp: InterpretResult | null = r.ok ? await r.json() : null;
        if (interp?.status === "ok" && interp.interpretations?.length) {
          chosen = interp.interpretations[0];
        } else {
          setObjectChoice({
            ...objectChoice, busy: false,
            error: interp?.status === "invalid"
              ? (interp.errors?.[0]?.message || "Your variant did not pass the check.")
              : "Could not parse your variant — try again or choose an option above.",
          });
          return;
        }
      } catch {
        setObjectChoice({ ...objectChoice, busy: false,
          error: "Could not parse your variant — try again or choose an option above." });
        return;
      }
    } else {
      const opt = objectChoice.options[objectChoice.selected];
      chosen = { ...opt, source: objectChoice.selected === 0 ? "first" : "alternative" };
    }
    // [07.11] подтверждение разблокирует старт; запуск — кнопкой «Начать исследование»
    setObjectConfirmed(chosen);
    setChannelOwner(objectChoice.creator && objectChoice.owner ? objectChoice.owner : null);
    setObjectSig(JSON.stringify(formData));
    setObjectChoice(null);
  };

  const launchResearch = async (requestData: Record<string, unknown>, industryStr: string) => {
    setIsSubmitting(true);
    setIsResearchPaused(false);
    setElapsedSeconds(0);
    setResearchStartTime(Date.now()); 
    setResearchDuration(null); 
    if (elapsedTimerRef.current) clearInterval(elapsedTimerRef.current);
    elapsedTimerRef.current = setInterval(() => setElapsedSeconds(s => s + 1), 1000);
    try {
      try {
        localStorage.setItem(LAST_REQUEST_FORM_DATA_KEY, JSON.stringify(formData));
      } catch (e) {
        console.warn("Не удалось сохранить данные последнего запроса:", e);
      }

      console.log(
        "[Market Research] Sending request to market-research-service (direct)..."
      );
      console.log("[Market Research] Request data:", requestData);

      // Get API base URL from environment or use default
      // HARDCODED FOR NOW - env var not working
      const apiBaseUrl = API_BASE;

      const response = await marketResearchFetch(
        `${apiBaseUrl}/api/v1/research/direct`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestData),
        }
      );

      console.log("[Market Research] Response status:", response.status);

      if (!response.ok) {
        // 422 = authoritative validation gate rejected the request (e.g. direct
        // API call or a race after pre-flight). Render structured field errors.
        if (response.status === 422) {
          const body = await response.json().catch(() => null);
          const verdict: ValidationResult | undefined = body?.detail ?? body;
          if (verdict?.errors?.length) {
            setValidationErrors(verdict.errors);
            setValidationWarnings(verdict.warnings || []);
            setIsSubmitting(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
          }
        }
        const errorText = await response.text().catch(() => "Unknown error");
        throw new Error(
          `Failed to start research (${response.status}). ` +
            `Make sure the backend service is running at ${apiBaseUrl}. ` +
            `Error: ${errorText.substring(0, 200)}`
        );
      }

      const result = await response.json();
      console.log(
        "[Market Research] Research started with ID:",
        result.research_id
      );
      console.log("[Market Research] Initial status:", result);

      // ===== LOG AGENTS STATUS =====
      if (result.agents_status) {
        console.log("=" .repeat(80));
        console.log("🔍 AGENT HEALTH CHECK RESULTS:");
        console.log("=" .repeat(80));

        result.agents_status.agents.forEach((agent: any) => {
          const statusEmoji = agent.ready ? "✅" : "❌";
          console.log(
            `${statusEmoji} ${agent.name} (port ${agent.port}): ${agent.status}`
          );
          if (agent.error) {
            console.log(`   Error: ${agent.error}`);
          }
        });

        console.log(`Overall Ready: ${result.agents_status.all_ready}`);
        console.log("=" .repeat(80));

        // If agents are not ready, show error
        if (!result.agents_status.all_ready) {
          console.error("❌ Cannot start research: Critical agents are not ready!");
        }
      }

      setResearchId(result.research_id);
      setResearchStatus(result);
      // [ТЗ-5.2] Persist the handle so the job survives a tab close/reload (reconnect on mount).
      saveActiveResearch({
        research_id: result.research_id,
        startedAt: Date.now(),
        productName: formData.productName,
        industry: industryStr,
        location: [formData.region, formData.country].filter(Boolean).join(", "),
      });
      console.log("[ТЗ-5.2] Active research persisted for tab-survival:", result.research_id);
      pollResearchStatus(result.research_id);
    } catch (err: any) {
      console.error("[Market Research] Error starting research:", err);
      // Network error or other fetch error
      if (
        err.message?.includes("fetch") ||
        err.message?.includes("network") ||
        err.code === "ECONNREFUSED" ||
        err.message?.includes("Failed to fetch")
      ) {
        setError(
          `Failed to connect to the backend service. ` +
            `Make sure the market research service is running at ${
              process.env.NEXT_PUBLIC_SOLUTIONS_API_URL ||
              "http://localhost:8002"
            }. ` +
            `Error: ${err.message || "Connection refused"}`
        );
      } else {
        setError(err.message || "Error starting research");
      }
      setIsSubmitting(false);
    }
  };

  const pollResearchStatus = async (id: string) => {
    if (isResearchPausedRef.current) return;

    console.log("=".repeat(80));
    console.log("🔄 [POLLING] Starting status polling for ID:", id);
    console.log("=".repeat(80));

    // Clear any existing timer first
    if (pollingIntervalRef.current) {
      console.log("⚠️ [POLLING] Clearing existing interval before starting new one");
      clearTimeout(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    const pollingToken = `${id}:${Date.now()}`;
    pollingTokenRef.current = pollingToken;

    const pollInterval = 2500;
    const maxHardFailures = 15;
    const maxTransientFailures = 360; // ~15 min with 2.5s interval
    const maxPollingDurationMs = 90 * 60 * 1000; // 90 min
    const startedAt = Date.now();

    let pollCount = 0;
    let hardFailures = 0;
    let transientFailures = 0;

    // Get API base URL from environment or use default
    const apiBaseUrl =
      API_BASE;

    const stopPolling = () => {
      if (pollingIntervalRef.current) {
        clearTimeout(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
      if (pollingTokenRef.current === pollingToken) {
        pollingTokenRef.current = null;
      }
      if (elapsedTimerRef.current) {
        clearInterval(elapsedTimerRef.current);
        elapsedTimerRef.current = null;
      }
    };

    const scheduleNext = () => {
      if (pollingTokenRef.current !== pollingToken) return;
      pollingIntervalRef.current = setTimeout(runPoll, pollInterval);
    };

    const runPoll = async () => {
      if (pollingTokenRef.current !== pollingToken || isResearchPausedRef.current) return;

      const elapsed = Date.now() - startedAt;
      if (elapsed >= maxPollingDurationMs) {
        stopPolling();
        setIsSubmitting(false);
        setIsResearchPaused(false);
        setError(
          "Research is taking too long. Sync the status or start it again."
        );
        return;
      }

      pollCount++;

      try {
        const response = await marketResearchFetch(`${apiBaseUrl}/api/v1/research/${id}`, {
          cache: "no-store",
          headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            Pragma: "no-cache",
          },
        });

        if (!response.ok) {
          if ([429, 502, 503, 504].includes(response.status)) {
            transientFailures++;
            if (transientFailures >= maxTransientFailures) {
              stopPolling();
              setIsSubmitting(false);
              setIsResearchPaused(false);
              setError("Temporary network/API errors. Try refreshing the status or restarting the research.");
              return;
            }
            scheduleNext();
            return;
          }
          hardFailures++;
          if (hardFailures >= maxHardFailures) {
            stopPolling();
            setIsSubmitting(false);
            setIsResearchPaused(false);
            setError(`Unable to fetch research status (HTTP ${response.status}).`);
            return;
          }
          scheduleNext();
          return;
        }

        const status: ResearchStatus = await response.json();
        hardFailures = 0;
        transientFailures = 0;

        setResearchStatus(status);

        if (status.status === "completed") {
          console.log("=".repeat(80));
          console.log("✅ ✅ ✅ RESEARCH COMPLETED! ✅ ✅ ✅");
          console.log("=".repeat(80));
          console.log("[Market Research] Fetching report...");

          stopPolling();
          setIsSubmitting(false);
          setIsResearchPaused(false);

          // Вычисляем длительность исследования
          if (researchStartTime) {
            const endTime = Date.now();
            const durationMs = endTime - researchStartTime;
            const totalSeconds = Math.floor(durationMs / 1000);
            const minutes = Math.floor(totalSeconds / 60);
            const seconds = totalSeconds % 60;
            setResearchDuration({ minutes, seconds });
            console.log(
              `[Market Research] Duration: ${minutes} min ${seconds} sec`
            );
          }

          await fetchResearchReport(id);
          return;
        } else if (status.status === "failed") {
          stopPolling();
          setIsSubmitting(false);
          setIsResearchPaused(false);
          clearActiveResearch(); // [ТЗ-5.2] failed run must not be reconnected on next mount
          setError(
            `Research failed: ${
              status.error || status.current_stage || "Unknown error"
            }`
          );
          return;
        }

        scheduleNext();
      } catch (err: any) {
        console.error(`❌ [POLLING #${pollCount}] Error:`, err);
        const isTransient =
          err?.message?.includes("fetch") ||
          err?.message?.includes("network") ||
          err?.message?.includes("Failed to fetch") ||
          err?.name === "AbortError";

        if (isTransient) {
          transientFailures++;
          if (transientFailures >= maxTransientFailures) {
            stopPolling();
            setIsSubmitting(false);
            setIsResearchPaused(false);
            setError(
              `Unable to fetch research status. Check the service at ${apiBaseUrl}.`
            );
            return;
          }
        } else {
          hardFailures++;
          if (hardFailures >= maxHardFailures) {
            stopPolling();
            setIsSubmitting(false);
            setIsResearchPaused(false);
            setError(
              `Unable to fetch research status. Error: ${
                err.message || "Unknown error"
              }`
            );
            return;
          }
        }

        scheduleNext();
      }
    };

    console.log("✅ [POLLING] Timer mode enabled. Polling every", pollInterval, "ms");
    await runPoll();
  };

  const fetchResearchReport = async (id: string) => {
    console.log("[Market Research] Fetching research report for ID:", id);

    // Get API base URL from environment or use default
    const apiBaseUrl =
      API_BASE;

    try {
      // Fetch enhanced report (new format)
      const enhancedResponse = await marketResearchFetch(
        `${apiBaseUrl}/api/v1/research/${id}/enhanced-report`,
        {
          cache: "no-store",
          headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            Pragma: "no-cache",
          },
        }
      );

      if (enhancedResponse.ok) {
        const enhancedData = await enhancedResponse.json();
        console.log("=".repeat(80));
        console.log("📊 ENHANCED REPORT RECEIVED!");
        console.log("=".repeat(80));
        console.log("[Market Research] Product:", enhancedData.product_name);
        console.log("[Market Research] Industry:", enhancedData.industry);
        console.log("[Market Research] Location:", enhancedData.location);
        console.log(
          "[Market Research] Key Findings:",
          enhancedData.executive_summary?.key_findings?.length
        );
        console.log(
          "[Market Research] Competitors:",
          enhancedData.competitive_analysis?.competitors?.length
        );
        console.log(
          "[Market Research] Target Segments:",
          enhancedData.target_audience?.segments?.length
        );

        // DETAILED LOGGING - FULL RESPONSE
        console.log("\n🔍 ПОЛНЫЙ ОТВЕТ ОТ БЭКЕНДА:");
        console.log(
          "Executive Summary:",
          JSON.stringify(enhancedData.executive_summary, null, 2)
        );
        console.log(
          "\nMarket Analysis TAM:",
          enhancedData.market_analysis?.market_size?.tam_value
        );
        console.log(
          "Market Analysis SAM:",
          enhancedData.market_analysis?.market_size?.sam_value
        );
        console.log(
          "Current Trends:",
          enhancedData.market_analysis?.market_trends?.current_trends
        );
        console.log(
          "\nTarget Audience Segments:",
          enhancedData.target_audience?.segments?.length
        );
        if (enhancedData.target_audience?.segments?.[0]) {
          console.log(
            "First Segment:",
            JSON.stringify(enhancedData.target_audience.segments[0], null, 2)
          );
        }
        console.log(
          "\nDirect Competitors:",
          enhancedData.competitive_analysis?.direct_competitors?.length
        );
        if (enhancedData.competitive_analysis?.direct_competitors?.[0]) {
          console.log(
            "First Competitor:",
            JSON.stringify(
              enhancedData.competitive_analysis.direct_competitors[0],
              null,
              2
            )
          );
        }
        console.log("=".repeat(80));
        setEnhancedReport(enhancedData);
        return; // Success, exit early
      } else if (enhancedResponse.status === 404) {
        // Enhanced report not found, try old format
        console.warn(
          "Enhanced report not available (404), falling back to old format"
        );
        try {
          const response = await marketResearchFetch(
            `${apiBaseUrl}/api/v1/research/${id}/report`,
            {
              cache: "no-store",
              headers: {
                "Cache-Control": "no-cache, no-store, must-revalidate",
                Pragma: "no-cache",
              },
            }
          );

          if (response.ok) {
            const data = await response.json();
            setResearchReport(data.report);
          } else {
            throw new Error(
              `Failed to fetch old format report: ${response.status}`
            );
          }
        } catch (fallbackErr: any) {
          console.error(
            "[Market Research] Error fetching old format report:",
            fallbackErr
          );
          setError(
            `Failed to fetch the report. Status: ${enhancedResponse.status}. Make sure the backend service is running at ${apiBaseUrl}`
          );
        }
      } else {
        // Server error (500, 503, etc.) - don't try fallback
        const errorText = await enhancedResponse
          .text()
          .catch(() => "Unknown error");
        console.error(
          `[Market Research] Enhanced report error: ${enhancedResponse.status}`,
          errorText
        );
        setError(
          `Server error while fetching the report (${enhancedResponse.status}). ` +
            `Make sure the market research backend service is running at ${apiBaseUrl}. ` +
            `Error: ${errorText.substring(0, 200)}`
        );
      }
    } catch (err: any) {
      console.error("[Market Research] Error fetching report:", err);
      // Network error or other fetch error
      if (
        err.message?.includes("fetch") ||
        err.message?.includes("network") ||
        err.code === "ECONNREFUSED"
      ) {
        setError(
          `Failed to connect to the backend service at ${apiBaseUrl}. ` +
            `Make sure the market research service is running. ` +
            `Error: ${err.message || "Connection refused"}`
        );
      } else {
        setError(
          `Error fetching the report: ${err.message || "Unknown error"}`
        );
      }
    }
  };

  const handlePauseResearch = () => {
    isResearchPausedRef.current = true;
    if (pollingIntervalRef.current) {
      clearTimeout(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    if (elapsedTimerRef.current) {
      clearInterval(elapsedTimerRef.current);
      elapsedTimerRef.current = null;
    }
    pollingTokenRef.current = null;
    setIsSubmitting(false);
    setIsResearchPaused(true);
  };

  const handleResumeResearch = () => {
    if (!researchId) return;
    isResearchPausedRef.current = false; // синхронно до вызова pollResearchStatus
    setError(null);
    setIsResearchPaused(false);
    setIsSubmitting(true);
    if (elapsedTimerRef.current) clearInterval(elapsedTimerRef.current);
    elapsedTimerRef.current = setInterval(() => setElapsedSeconds(s => s + 1), 1000);
    pollResearchStatus(researchId);
  };

  const handleRestartResearch = async () => {
    try {
      if (researchId) {
        const apiBaseUrl = API_BASE;
        await marketResearchFetch(`${apiBaseUrl}/api/v1/research/${researchId}`, {
          method: "DELETE",
        });
      }
    } catch (e) {
      console.warn("Не удалось отменить текущее исследование на сервере:", e);
    } finally {
      handleReset({ preserveFormData: true, useSavedFormData: true });
    }
  };

  const handleDownload = async (format: "docx" | "pdf") => {
    if ((!enhancedReport && !researchReport) || !researchId) return;
    if (downloadingFormat) return;

    setDownloadingFormat(format);
    try {
      const apiBaseUrl = API_BASE;

      let response = await marketResearchFetch(
        `${apiBaseUrl}/api/v1/research/${researchId}/report/${format}`,
        {
          method: "GET",
          headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            Pragma: "no-cache",
          },
        }
      );
      // [09.11 · beta tester 2, prod res_8b35e517416a: 3 × 403 missing_snapshot] the service keeps a research record for 4 h and
      // loses it when the dyno sleeps → take the document from Monitoring: the service sends the same DOCX there on completion,
      // it is stored in the database (the account page downloads from there too — ResearchHistory)
      if (!response.ok && format === "docx") {
        try {
          const saved = await monitoringFetch(
            `/api/monitoring/my-reports/${encodeURIComponent(researchId)}/artifact`
          );
          if (saved.ok) response = saved;
        } catch {
          /* the service answer stays — an honest error below */
        }
      }

      if (!response.ok) {
        throw new Error(`Error downloading the ${format.toUpperCase()} file`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `market-research-${researchId}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      // [09.11 · owner] after a successful download — to the rating panel (it is not visible below the result)
      window.setTimeout(() => gradeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 400);
    } catch (err: any) {
      setError(
        err.message || `Error downloading the ${format.toUpperCase()} file`
      );
    } finally {
      setDownloadingFormat(null);
    }
  };

  const handleReset = (options?: {
    preserveFormData?: boolean;
    useSavedFormData?: boolean;
  }) => {
    const preserveFormData = options?.preserveFormData ?? false;
    const useSavedFormData = options?.useSavedFormData ?? false;

    if (pollingIntervalRef.current) {
      clearTimeout(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    pollingTokenRef.current = null;

    if (!preserveFormData) {
      setFormData(defaultFormData);
    } else if (useSavedFormData) {
      try {
        const savedRaw = localStorage.getItem(LAST_REQUEST_FORM_DATA_KEY);
        if (savedRaw) {
          const saved = JSON.parse(savedRaw) as FormData;
          if (saved && typeof saved === "object") {
            setFormData((prev) => ({ ...prev, ...saved }));
          }
        }
      } catch (e) {
        console.warn("Не удалось восстановить сохранённые поля:", e);
      }
    }

    clearActiveResearch(); // [ТЗ-5.2] new/reset research drops the previous tab-survival handle
    setResearchId(null);
    setResearchStatus(null);
    setResearchReport(null);
    setEnhancedReport(null);
    setActiveSection("executive");
    setError(null);
    setIsSubmitting(false);
    setIsResearchPaused(false);
  };

  // [09.11 · owner: «no tester filled in the rating panel — it is not visible, it is below the result»] the rating panel anchor:
  // after a successful download the screen scrolls to it (handleDownload)
  const gradeRef = useRef<HTMLDivElement | null>(null);
  // [09.11 · owner «yes»] beta tester 2's report was in her account (Monitoring) but she never opened it → a line with a link;
  // only for a signed-in user — the same rule as the site header (token in localStorage)
  const [hasSiteLogin, setHasSiteLogin] = useState(false);
  useEffect(() => {
    try {
      setHasSiteLogin(!!localStorage.getItem("token"));
    } catch {
      /* storage unavailable (private mode) — no line */
    }
  }, []);
  // [18.11 · owner: «if a lot of time has passed between the report and the download — show the way to the account»] after
  // ACCOUNT_AFTER_MIN (the research server falls asleep) the account «Reports» section is the fast path — a visible panel with a button
  const [nowTick, setNowTick] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNowTick(Date.now()), 60000);
    return () => window.clearInterval(t);
  }, []);
  const reportAgeMin = minutesSince(enhancedReport?.completed_at, nowTick);
  const staleReport = reportAgeMin !== null && reportAgeMin >= ACCOUNT_AFTER_MIN;
  const accountNote = hasSiteLogin ? (
    staleReport ? (
      <div style={{ textAlign: "center", marginTop: "0.8rem", padding: "0.8rem 1rem", borderRadius: 10, background: "#eef6f9", color: "#1e293b" }}>
        <div style={{ fontSize: "0.95rem", marginBottom: "0.5rem" }}>
          More than {ACCOUNT_AFTER_MIN} minutes have passed since the report was ready — it opens fastest from your account.
        </div>
        <a href="/account?section=research" className="btn btn-primary btn-sm">Open my reports</a>
      </div>
    ) : (
      <p style={{ textAlign: "center", marginTop: "0.6rem", fontSize: "0.9rem", color: "#475569" }}>
        The report is also saved in your{" "}
        <a href="/account?section=research" style={{ color: "#1e6078", fontWeight: 600 }}>account</a> — you can open and download it there later.
      </p>
    )
  ) : null;

  return (
    <div className={styles.container}>
      <Header />
      {objectChoice && (
        // [06.11 · owner: pattern p.3–4] research-object confirmation window
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="research-object-title"
          style={{
            position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.55)", zIndex: 1000,
            display: "flex", alignItems: "center", justifyContent: "center", padding: "16px",
          }}
        >
          <div style={{
            background: "#fff", color: "#0f172a", borderRadius: "12px", maxWidth: "640px", width: "100%",
            maxHeight: "90vh", overflowY: "auto", padding: "24px", boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
          }}>
            <h2 id="research-object-title" style={{ margin: "0 0 6px", fontSize: "1.25rem" }}>
              We identified the object of research as:
            </h2>
            <p style={{ margin: "0 0 16px", color: "#475569", fontSize: "0.9rem" }}>
              We search for competitors and their prices based on it. Choose the right option or describe your own.
            </p>
            {objectChoice.note && (
              // [22.11 · Ш4.2] service note: creator's country outside the YouTube Partner Program / advertising ban
              <p role="note" style={{
                margin: "0 0 16px", padding: "10px 12px", background: "#fffbeb", border: "1px solid #fcd34d",
                borderRadius: "8px", color: "#78350f", fontSize: "0.88rem", lineHeight: 1.45,
              }}>
                {objectChoice.note}
              </p>
            )}
            {objectChoice.options.map((o, i) => (
              <label key={i} style={{
                display: "flex", gap: "10px", alignItems: "flex-start", padding: "12px", marginBottom: "8px",
                border: `2px solid ${objectChoice.selected === i ? "#0785f6" : "#e2e8f0"}`, borderRadius: "8px",
                cursor: "pointer",
              }}>
                <input type="radio" name="research-object" checked={objectChoice.selected === i}
                  onChange={() => setObjectChoice({ ...objectChoice, selected: i, error: null })}
                  style={{ marginTop: "4px", flexShrink: 0 }} />
                <span style={{ fontSize: "0.92rem", lineHeight: 1.45 }}>
                  <strong>{o.label}</strong>
                  {o.does && <><br />What it does: {o.does}</>}
                  {o.not_included && <><br />Does not do: {o.not_included}</>}
                  {o.unit_of_sale && <><br />How it is sold: {o.unit_of_sale}</>}
                  {o.compare_with && <><br />Compared with: {o.compare_with}</>}
                </span>
              </label>
            ))}
            <label style={{
              display: "flex", gap: "10px", alignItems: "flex-start", padding: "12px", marginBottom: "8px",
              border: `2px solid ${objectChoice.selected === -1 ? "#0785f6" : "#e2e8f0"}`, borderRadius: "8px",
              cursor: "pointer",
            }}>
              <input type="radio" name="research-object" checked={objectChoice.selected === -1}
                onChange={() => setObjectChoice({ ...objectChoice, selected: -1, error: null })}
                style={{ marginTop: "4px", flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: "0.92rem" }}>
                <strong>Your own variant</strong>
                <textarea
                  value={objectChoice.custom}
                  maxLength={CUSTOM_OBJECT_MAX}
                  rows={2}
                  placeholder="For example: shoe repair and key cutting"
                  onFocus={() => setObjectChoice({ ...objectChoice, selected: -1 })}
                  onChange={(e) => setObjectChoice({ ...objectChoice, selected: -1, custom: e.target.value, error: null })}
                  style={{ display: "block", width: "100%", marginTop: "6px", padding: "8px", borderRadius: "6px",
                    border: "1px solid #cbd5e1", fontSize: "0.92rem", boxSizing: "border-box", resize: "vertical" }}
                />
                <span style={{ fontSize: "0.8rem", color: "#64748b" }}>
                  {objectChoice.custom.length} / {CUSTOM_OBJECT_MAX}
                </span>
              </span>
            </label>
            {objectChoice.creator && (
              // [02.12 · владелец «а»] группа К: кто ведёт канал — от ответа зависит, считать ли редакции и студии конкурентами
              <fieldset style={{ border: "1px solid #e2e8f0", borderRadius: "8px", padding: "10px 12px", margin: "8px 0 0" }}>
                <legend style={{ fontWeight: 600, fontSize: "0.92rem", padding: "0 4px" }}>Who runs your channel?</legend>
                <p style={{ margin: "0 0 6px", color: "#64748b", fontSize: "0.82rem" }}>This decides who counts as a competitor: solo creators only, or editorial teams and studios too.</p>
                {([["person", "I do — a solo creator"], ["organization", "An editorial team or studio — a team, several hosts or shows"]] as const).map(([v, lbl]) => (
                  <label key={v} style={{ display: "flex", gap: "8px", alignItems: "flex-start", padding: "4px 0", cursor: "pointer",
                    fontSize: "0.9rem" }}>
                    <input type="radio" name="channel-owner" checked={objectChoice.owner === v}
                      onChange={() => setObjectChoice({ ...objectChoice, owner: v, error: null })}
                      style={{ marginTop: "3px", flexShrink: 0 }} />
                    <span>{lbl}</span>
                  </label>
                ))}
              </fieldset>
            )}
            {objectChoice.error && (
              <p role="alert" style={{ color: "#b91c1c", fontSize: "0.9rem", margin: "4px 0 0" }}>{objectChoice.error}</p>
            )}
            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", flexWrap: "wrap", marginTop: "16px" }}>
              <button type="button" disabled={objectChoice.busy} onClick={() => { setObjectChoice(null); setObjectChecked(false); }}
                style={{ padding: "10px 18px", borderRadius: "8px", border: "1px solid #cbd5e1", background: "#fff",
                  cursor: "pointer", fontSize: "0.95rem" }}>
                Back
              </button>
              <button type="button" disabled={objectChoice.busy} onClick={confirmResearchObject}
                className={styles.submitButton} style={{ width: "auto" }}>
                {objectChoice.busy ? (<><div className={styles.spinner} />Parsing your variant…</>)
                  : "Confirm the object"}
              </button>
            </div>
          </div>
        </div>
      )}
      <main className={styles.main}>
        <div className={styles.hero}>
          <div className={styles.heroContent}>
            <h1>
              <FiBarChart2
                style={{ marginRight: "1rem", verticalAlign: "middle" }}
              />
              MarketSense — AI Market Research Tool
            </h1>
            <p className={styles.heroDescription}>
              Live web research, competitor analysis, and market sizing.
              MarketSense helps founders and analysts collect live web data,
              validate sources, map competitors, segment the target audience,
              and estimate market size in minutes, not weeks.
            </p>
          </div>
        </div>

        <BetaRunsPanel locale="en" refreshKey={`${researchId || ""}:${researchStatus?.status || ""}`} />

        {error && (
          <div className={styles.errorSection}>
            <div className={styles.errorAlert}>
              <FiAlertCircle className={styles.errorIcon} size={24} />
              <div className={styles.errorContent}>
                <h3 className={styles.errorTitle}>Error</h3>
                <p className={styles.errorMessage}>{error}</p>
                <button
                  className={styles.retryButton}
                  onClick={() => setError(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Pre-flight validation issues (errors block submit, warnings are advisory) */}
        {(validationErrors.length > 0 || validationWarnings.length > 0) && (
          <div className={styles.errorSection}>
            {validationErrors.length > 0 && (
              <div
                style={{
                  border: "1px solid #f3b1b1",
                  background: "#fdecec",
                  borderRadius: 12,
                  padding: "1rem 1.25rem",
                  marginBottom: validationWarnings.length > 0 ? "0.75rem" : 0,
                }}
              >
                <h3 style={{ display: "flex", alignItems: "center", gap: 8, color: "#b42318", margin: "0 0 0.5rem" }}>
                  <FiAlertCircle size={20} /> Please review your request
                </h3>
                <ul style={{ margin: 0, paddingLeft: "1.1rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                  {validationErrors.map((issue, i) => (
                    <li key={`${issue.code}-${i}`} style={{ color: "#742a2a" }}>
                      <span>{issue.message}</span>
                      {issue.actions && issue.actions.length > 0 && (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 6 }}>
                          {issue.actions.map((action, j) => (
                            <button
                              key={j}
                              type="button"
                              onClick={() => handleApplyValidationAction(action)}
                              style={{
                                border: "1px solid #b42318",
                                background: "#fff",
                                color: "#b42318",
                                borderRadius: 8,
                                padding: "4px 10px",
                                cursor: "pointer",
                                fontSize: "0.85rem",
                              }}
                            >
                              {action.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {validationWarnings.length > 0 && (
              <div
                style={{
                  border: "1px solid #f0d28a",
                  background: "#fdf6e3",
                  borderRadius: 12,
                  padding: "0.75rem 1.25rem",
                }}
              >
                <strong style={{ color: "#8a6d1f" }}>Warnings (you can proceed):</strong>
                <ul style={{ margin: "0.4rem 0 0", paddingLeft: "1.1rem" }}>
                  {validationWarnings.map((issue, i) => (
                    <li key={`${issue.code}-${i}`} style={{ color: "#8a6d1f" }}>{issue.message}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Health Status — строка-плейсхолдер ВО ВРЕМЯ первой проверки, чтобы
            блок присутствовал сразу при загрузке страницы (не «выпрыгивал» позже).
            Пока идёт проверка — «Проверка…»; при сбое — ошибка + ретрай. */}
        {(isLoadingHealth || !healthStatus) && (
          <div className={styles.healthSection}>
            <div className={styles.healthCard} style={{ padding: "0.6rem 1rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                {isLoadingHealth ? (
                  <>
                    <FiRefreshCw className={styles.spin} />
                    <span style={{ fontWeight: 600, fontSize: "0.9rem", color: "#64748b" }}>
                      Checking system status…
                    </span>
                    {healthSlow && (
                      <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
                        The service is starting after a pause — usually under a minute.
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <FiAlertCircle color="#b42318" />
                    <span style={{ fontWeight: 600, fontSize: "0.9rem", color: "#b42318" }}>
                      Could not get system status
                    </span>
                    <button
                      type="button"
                      className={styles.healthRefreshButton}
                      onClick={() => fetchHealthStatus(true)}
                      disabled={isRefreshingHealth}
                      title="Retry check"
                    >
                      <FiRefreshCw className={isRefreshingHealth ? styles.spin : ""} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Health Status — компактная полоса готовности. Точки = по компоненту
            (цвет несёт состояние даже свёрнутой). Детали авто-раскрываются при
            сбое; по клику можно развернуть полный список. Для оператора. */}
        {!isLoadingHealth && healthStatus && (() => {
          const agents: any[] = healthStatus.agents || [];
          const readyCount = agents.filter((a) => a.ready).length;
          const showDetail = healthExpanded || !healthStatus.all_ready;
          const detailAgents = healthExpanded ? agents : agents.filter((a) => !a.ready);
          return (
            <div className={styles.healthSection}>
              <div
                className={styles.healthCard}
                onClick={() => setHealthExpanded((v) => !v)}
                style={{ cursor: "pointer", padding: "0.6rem 1rem" }}
                title="Show/hide component details"
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                  <div style={{ display: "flex", gap: 5 }}>
                    {agents.map((a, i) => (
                      <span
                        key={i}
                        title={`${a.name}: ${a.status}`}
                        style={{
                          width: 9, height: 9, borderRadius: "50%",
                          background: a.ready ? "#22c55e" : (a.optional || a.status === "starting") ? "#f59e0b" : "#ef4444",
                        }}
                      />
                    ))}
                  </div>
                  <span style={{ fontWeight: 600, fontSize: "0.9rem", color: healthStatus.all_ready ? "#166534" : healthWarmingUp ? "#b45309" : "#b42318" }}>
                    {healthStatus.all_ready ? "System is ready" : healthWarmingUp ? "Service is starting…" : "System not ready"}
                  </span>
                  <span style={{ fontSize: "0.8rem", color: "#6c757d" }}>{readyCount}/{agents.length}</span>
                  <span style={{ flex: 1 }} />
                  <button
                    type="button"
                    className={styles.healthRefreshButton}
                    onClick={(e) => { e.stopPropagation(); fetchHealthStatus(true); }}
                    disabled={isRefreshingHealth}
                    title="Refresh service statuses"
                  >
                    <FiRefreshCw className={isRefreshingHealth ? styles.spin : ""} />
                  </button>
                  <span style={{ color: "#9aa", fontSize: "0.8rem", transform: healthExpanded ? "rotate(180deg)" : "none", transition: "transform .2s" }}>▾</span>
                </div>

                {showDetail && (
                  <div
                    style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "0.5rem", marginTop: "0.65rem" }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {detailAgents.map((agent: any, index: number) => {
                      const starting = !agent.ready && agent.status === "starting";
                      const soft = agent.optional || starting;
                      return (
                      <div
                        key={index}
                        style={{
                          padding: "0.5rem 0.65rem",
                          border: "1px solid",
                          borderColor: agent.ready ? "#c3e6cb" : soft ? "#fff3cd" : "#f5c6cb",
                          borderRadius: 8,
                          backgroundColor: agent.ready ? "#f7fdf9" : soft ? "#fffef5" : "#fff5f6",
                          display: "flex", alignItems: "center", gap: "0.5rem",
                        }}
                      >
                        <span style={{ fontSize: "1.1rem" }}>{agent.ready ? "✅" : starting ? "⏳" : agent.optional ? "⚠️" : "❌"}</span>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 500, fontSize: "0.85rem" }}>
                            {agent.name}
                            {agent.port && <span style={{ color: "#6c757d", fontSize: "0.8rem" }}> :{agent.port}</span>}
                            {agent.optional && <span style={{ color: "#856404", fontSize: "0.72rem", marginLeft: "0.25rem" }}>(opt.)</span>}
                          </div>
                          <div style={{ fontSize: "0.78rem", color: agent.ready ? "#28a745" : soft ? "#856404" : "#dc3545" }}>{starting ? "starting" : agent.status}</div>
                          {agent.error && <div style={{ fontSize: "0.72rem", color: "#6c757d", marginTop: "0.2rem" }}>{agent.error}</div>}
                        </div>
                      </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* [28.11] The form is locked while the system is not ready — the reason in plain words */}
        {!isLoadingHealth && formLocked && (healthUnreachable || (healthStatus && !healthStatus.all_ready)) && (
          <div className={styles.errorSection}>
            <div style={{
              maxWidth: '900px',
              margin: '0 auto 2rem',
              padding: '1rem',
              background: '#fff3cd',
              border: '1px solid #ffc107',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem'
            }}>
              <FiAlertCircle size={24} color="#856404" />
              {healthUnreachable && !healthStatus?.all_ready ? (
                <div>
                  <strong style={{ color: '#856404', fontSize: '0.95rem' }}>
                    {PLANNED_MAINTENANCE ? "Server maintenance: we are moving our servers" : "The research service does not respond"}
                  </strong>
                  <p style={{ margin: '0.25rem 0 0', color: '#856404', fontSize: '0.9rem' }}>
                    {PLANNED_MAINTENANCE
                      ? "Market research is temporarily unavailable. We expect it back on December 1–2 — the form will open by itself. Questions: info@upgrowplan.com"
                      : "The form will open as soon as it answers — the page checks by itself. You can also come back a little later."}
                  </p>
                </div>
              ) : healthWarmingUp ? (
                <div>
                  <strong style={{ color: '#856404', fontSize: '0.95rem' }}>The service is starting after a pause</strong>
                  <p style={{ margin: '0.25rem 0 0', color: '#856404', fontSize: '0.9rem' }}>
                    {readinessWarming.length > 0 ? `Right now: ${readinessWarming.join("; ")}. ` : ""}
                    This usually takes under a minute. The form will open by itself — no need to click anything.
                  </p>
                </div>
              ) : (
                <div>
                  <strong style={{ color: '#856404', fontSize: '0.95rem' }}>Research cannot be started right now</strong>
                  <p style={{ margin: '0.25rem 0 0', color: '#856404', fontSize: '0.9rem' }}>
                    {readinessBlocking.length > 0
                      ? `Not working: ${readinessBlocking.join("; ")}. `
                      : "Some required parts of the system are unavailable. "}
                    The form will open as soon as everything works — the page checks by itself.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* [28.11] Notes when the system is ready (they do not lock anything) */}
        {!isLoadingHealth && !formLocked && !isSubmitting && readinessNotes.length > 0 && (
          <div style={{ maxWidth: '900px', margin: '0 auto 1rem', color: '#6b7280', fontSize: '0.85rem' }}>
            Please note: {readinessNotes.join("; ")}.
          </div>
        )}

        {!isCompletedView && (
          <>
          <div className={styles.formSection}>
            <div className={styles.card}>
            {(isSubmitting && !isResearchPaused) ? (() => {
              // ── WAITING VIEW (исследование идёт): сводка запроса + динамическое
              //    превью разделов (загорается по pipeline_status) + блок доверия.
              const pipeline = researchStatus?.pipeline_status;
              const agentMap: Record<string, PipelineAgent> = {};
              (pipeline?.agents ?? []).forEach((a) => { agentMap[a.name] = a; });
              const statusOf = (agent: string): string =>
                researchStatus?.status === "completed"
                  ? "completed"
                  : agentMap[agent]?.status || "waiting";
              const S_ICON: Record<string, string> = { waiting: "○", running: "▶", completed: "✓", timeout: "⚠", failed: "✗" };
              const S_COLOR: Record<string, string> = { waiting: "#9aa7b4", running: "#0683f5", completed: "#16a34a", timeout: "#f97316", failed: "#ef4444" };
              const sectionDefs = [
                { label: "Market size — TAM / SAM / obtainable market volume", agent: "MarketSizingAgent" },
                { label: "Competitive analysis", agent: "CompetitorAnalysisAgent" },
                { label: "Competitor pricing analysis", agent: "CompetitorAnalysisAgent" },
                { label: "Target audience & segments", agent: "TargetAudienceAgent" },
                { label: "Market trends & drivers", agent: "TrendsAnalysisAgent" },
                { label: "Consumer insights", agent: "ConsumerInsightsAgent" },
                { label: "Strategic recommendations", agent: "ValidationAgent" },
              ];
              const location = [formData.region, formData.country].filter(Boolean).join(", ");
              const goals = formData.researchGoals
                .map((g) => researchGoalOptions.find((o) => o.value === g)?.label || g)
                .join(" · ");
              const industry = productTypeToIndustry[formData.productTypes[0]] ?? formData.productTypes[0];
              const summaryRows: [string, string][] = [
                ["Product", formData.productName],
                ["Location", location || "—"],
                ["Business type", formData.businessTypes.join(", ")],
                ["Industry", industry],
                ["Goals", goals],
                ...(formData.requesterRole
                  ? [["For whom", requesterRoleOptions.find((o) => o.value === formData.requesterRole)?.label || formData.requesterRole] as [string, string]]
                  : []),
              ];
              if (formData.priceSegment) {
                summaryRows.push(["Segment", priceSegmentOptions.find((o) => o.value === formData.priceSegment)?.label || formData.priceSegment]);
              }
              if (formData.capacityLimit) {
                const _cap = capacityLimitOptions.find((o) => o.value === formData.capacityLimit);
                summaryRows.push(["Capacity", formData.capacityLimit === "none"
                  ? (_cap?.label || formData.capacityLimit)
                  : `${formData.capacityValue} ${_cap?.unit || ""}`.trim()]);
              }
              if (formData.purchaseFrequency && !isDigitalForm) {
                summaryRows.push(["Purchase frequency", `${formData.purchaseFrequency} per month`]);
              }
              if (formData.plannedCustomersFirstYear) {
                summaryRows.push(["Customers", `${formData.plannedCustomersFirstYear} ${({ day: "per day", month: "per month", year: "per year" } as Record<string, string>)[formData.plannedCustomersPeriod || (isDigitalForm ? "year" : "day")]}`]);
              }
              if (formData.plannedAvgCheck) {
                summaryRows.push(["Your average check", checkCurrency ? `${checkCurrency.symbol}${formData.plannedAvgCheck} (${checkCurrency.code})` : `${formData.plannedAvgCheck} (report currency)`]);
              }
              return (
                <div>
                  <h2 style={{ marginBottom: "0.35rem" }}>Researching your market</h2>
                  <p className={styles.formDescription} style={{ marginBottom: "1.1rem" }}>
                    This takes ~10–15 minutes — 6 agents gather data from real sources.
                    You can keep the tab open; progress and logs are below.
                  </p>

                  {/* Сводка запроса — подтверждение «что исследуем» */}
                  <div style={{ border: "1px solid #e3e8ef", background: "#f8fafc", borderRadius: 12, padding: "0.9rem 1.1rem", marginBottom: "1rem" }}>
                    <div style={{ fontWeight: 600, fontSize: "0.95rem", marginBottom: "0.6rem", color: "#0b1a21" }}>What we're researching</div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.5rem 1.25rem" }}>
                      {summaryRows.filter(([, v]) => v && v.trim()).map(([k, v]) => (
                        <div key={k} style={{ display: "flex", gap: "0.5rem", fontSize: "0.88rem" }}>
                          <span style={{ color: "#64748b", minWidth: 96 }}>{k}</span>
                          <span style={{ color: "#0b1a21", fontWeight: 500 }}>{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Превью разделов отчёта — загорается по мере готовности агентов */}
                  <div style={{ border: "1px solid #e3e8ef", borderRadius: 12, padding: "0.9rem 1.1rem", marginBottom: "1rem" }}>
                    <div style={{ fontWeight: 600, fontSize: "0.95rem", marginBottom: "0.6rem", color: "#0b1a21" }}>What's in the report</div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "0.4rem 1.25rem" }}>
                      {sectionDefs.map((s, i) => {
                        const st = statusOf(s.agent);
                        return (
                          <div key={i} style={{ display: "flex", alignItems: "center", gap: "0.55rem", fontSize: "0.88rem" }}>
                            <span style={{ color: S_COLOR[st] || "#9aa7b4", width: 16, textAlign: "center", fontWeight: 700 }}>
                              {S_ICON[st] || "○"}
                            </span>
                            <span style={{ color: st === "completed" ? "#0b1a21" : "#475569", fontWeight: st === "running" ? 600 : 400 }}>
                              {s.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Блок доверия / методология */}
                  <div style={{ border: "1px solid #dbeafe", background: "#f0f7ff", borderRadius: 12, padding: "0.9rem 1.1rem", marginBottom: "0.5rem" }}>
                    <div style={{ fontWeight: 600, fontSize: "0.95rem", marginBottom: "0.5rem", color: "#0b1a21" }}>While the analysis runs</div>
                    <ul style={{ margin: 0, paddingLeft: "1.1rem", color: "#334155", fontSize: "0.86rem", display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                      <li>Data from real sources — Google Places, Statista, industry reports. We don't invent numbers.</li>
                      <li>Every metric is tied to a source; modeled estimates are honestly flagged as indicative.</li>
                      <li>The result is comprehensive: market, competitors, audience, trends, insights, pricing and strategy.</li>
                    </ul>
                    <div style={{ marginTop: "0.55rem", fontSize: "0.8rem", color: "#64748b" }}>
                      You can stop at any time — the session is kept for up to 1 hour.
                    </div>
                  </div>
                </div>
              );
            })() : (
              <>
                <h2>Research data</h2>
                <p className={styles.formDescription}>
                  Tell us about your idea or project. The more detail you
                  provide, the more accurate and relevant the market research
                  will be. Fields marked with an asterisk (*) are required.
                </p>
              </>
            )}
            <form onSubmit={handleSubmit} className={styles.form}>
              {/* [28.11] while the system is not ready the browser locks every field and button of the form at once */}
              <fieldset disabled={formLocked} aria-disabled={formLocked}
                style={{ border: 0, padding: 0, margin: 0, minWidth: 0, opacity: formLocked ? 0.55 : 1 }}>
              {/* Поля формы скрываются во время исследования — показываются снова при паузе */}
              {(!isSubmitting || isResearchPaused) && (<>
              {/* [16.12 · владелец] для кого исследование — первым; при профессиональном подходе — бриф клиента (скачать / загрузить) */}
              <div className={styles.section}>
                <h3>Who is this research for? *</h3>
                <div className={styles.buttonGroup} style={requiredFieldStyle(!formData.requesterRole)}>
                  {requesterRoleOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={formData.requesterRole === option.value ? styles.buttonActive : styles.button}
                      onClick={() => setFormData((prev) => ({ ...prev, requesterRole: prev.requesterRole === option.value ? "" : option.value }))}
                    >
                      {formData.requesterRole === option.value && <FiCheck style={{ marginRight: "0.5rem" }} />}
                      {option.label}
                    </button>
                  ))}
                </div>
                <span style={{ color: "#64748b", fontSize: "0.85rem" }}>For client work, a brief opens: a template for the meeting and uploading the answers into the form.</span>
                {submitAttempted && !formData.requesterRole && (
                  <span style={fieldErrorTextStyle}> Choose an option</span>
                )}
                {isProRole && (
                  <div style={{ marginTop: "0.9rem", padding: "0.9rem 1rem", border: "1px solid #cbd5e1", borderRadius: "8px", background: "#f8fafc" }}>
                    <strong>Client brief</strong>
                    <p style={{ margin: "0.35rem 0 0.6rem", fontSize: "0.9rem", color: "#475569" }}>Download the template, fill it in with your client and upload it — the answers are copied into the form fields below. Check them before the start. The file is not stored.</p>
                    <div className={styles.buttonGroup}>
                      <a className={styles.button} href="/briefs/market-research-brief-en.docx" download style={{ textDecoration: "none" }}>
                        <FiDownload style={{ marginRight: "0.5rem" }} />Download the brief template (Word)
                      </a>
                      <label className={styles.button} style={{ cursor: briefBusy ? "wait" : "pointer" }}>
                        <FiUpload style={{ marginRight: "0.5rem" }} />{briefBusy ? "Reading the brief…" : "Upload a brief (.docx, .txt)"}
                        <input type="file" accept=".docx,.txt,.md" hidden disabled={briefBusy}
                          onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void applyBrief(file); }} />
                      </label>
                    </div>
                    <div style={{ marginTop: "0.5rem", fontSize: "0.85rem", color: "#64748b" }}>The brief is optional — you can fill in the fields below manually.</div>
                    <button type="button" onClick={() => setBriefPasteOpen((v) => !v)}
                      style={{ marginTop: "0.5rem", background: "none", border: 0, padding: 0, color: "#0785f6", cursor: "pointer",
                        fontSize: "0.9rem", textDecoration: "underline" }}>
                      {briefPasteOpen ? "Hide the text field" : "Your own brief in another format? Paste its text"}
                    </button>
                    {briefPasteOpen && (
                      <div style={{ marginTop: "0.5rem" }}>
                        <textarea className={styles.textarea} rows={5} value={briefText} onChange={(e) => setBriefText(e.target.value)}
                          placeholder="Paste the brief text, meeting notes or the client's email"
                          style={{ width: "100%", boxSizing: "border-box" }} />
                        <div style={{ marginTop: "0.4rem" }}>
                          <button type="button" className={styles.button} disabled={briefBusy || briefText.trim().length < 40}
                            onClick={() => void applyBrief(null)}>
                            {briefBusy ? "Reading the brief…" : "Fill the form from the text"}
                          </button>
                        </div>
                      </div>
                    )}
                    {briefResult && (
                      <div style={{ marginTop: "0.6rem", fontSize: "0.9rem", color: briefResult.ok ? "#166534" : "#b45309" }}>
                        {briefResult.ok && briefResult.filled.length > 0 && (<div>Filled from the brief: {briefResult.filled.join(", ")}.</div>)}
                        {briefResult.ok && briefResult.missing.length > 0 && (
                          <div style={{ color: "#b45309" }}>Not found in the brief (fill in manually): {briefResult.missing.join(", ")}.</div>)}
                        {briefResult.note && <div>{briefResult.note}</div>}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className={styles.section}>
                <h3>Basic information</h3>
                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Product or service name *
                  </label>
                  <input
                    ref={productNameInputRef}
                    type="text"
                    name="productName"
                    value={formData.productName}
                    onChange={handleInputChange}
                    className={styles.input}
                    placeholder="e.g., Specialty coffee shop"
                    style={requiredFieldStyle(!formData.productName.trim())}
                  />
                  {submitAttempted && !formData.productName.trim() && (
                    <span style={fieldErrorTextStyle}>Required field</span>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Description *</label>
                  <textarea
                    name="productDescription"
                    value={formData.productDescription}
                    onChange={handleInputChange}
                    className={styles.textarea}
                    placeholder="Describe your product or service as you see it ..."
                    rows={4}
                    style={requiredFieldStyle(!formData.productDescription.trim())}
                  />
                  {submitAttempted && !formData.productDescription.trim() && (
                    <span style={fieldErrorTextStyle}>Required field</span>
                  )}
                </div>

                <div className={styles.formGroupRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Country *</label>
                    <select
                      name="country"
                      value={formData.country}
                      onChange={handleInputChange}
                      className={styles.input}
                      style={requiredFieldStyle(!formData.country)}
                    >
                      <option value="">— Select a country —</option>
                      {COUNTRIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    {submitAttempted && !formData.country && (
                      <span style={fieldErrorTextStyle}>Required field</span>
                    )}
                    {formData.country && LOW_COVERAGE_COUNTRIES.has(formData.country) && (
                      <p style={{
                        marginTop: "0.5rem",
                        fontSize: "0.8rem",
                        color: "#b45309",
                        backgroundColor: "#fffbeb",
                        border: "1px solid #fcd34d",
                        borderRadius: "6px",
                        padding: "0.5rem 0.75rem",
                        lineHeight: 1.4,
                      }}>
                        ⚠️ Public data for this market may be limited — the report may have lower confidence.
                      </p>
                    )}
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.label}>Region (optional)</label>
                    <input
                      type="text"
                      name="region"
                      value={formData.region}
                      onChange={handleInputChange}
                      className={styles.input}
                      placeholder="e.g., San Diego"
                    />
                  </div>
                </div>
              </div>

              <div className={styles.section}>
                <h3>Business type * (multiple choice)</h3>
                <div className={styles.buttonGroup} style={requiredFieldStyle(formData.businessTypes.length === 0)}>
                  {businessTypeOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={
                        formData.businessTypes.includes(option.value)
                          ? styles.buttonActive
                          : styles.button
                      }
                      onClick={() => handleBusinessTypeToggle(option.value)}
                    >
                      {formData.businessTypes.includes(option.value) && (
                        <FiCheck style={{ marginRight: "0.5rem" }} />
                      )}
                      {option.label}
                    </button>
                  ))}
                </div>
                {submitAttempted && formData.businessTypes.length === 0 && (
                  <span style={fieldErrorTextStyle}>Select at least one option</span>
                )}
              </div>

              <div className={styles.section}>
                <h3>Product or service type * (multiple choice)</h3>
                {BETA_DIGITAL_HINT && (
                  <p className={styles.formDescription} style={{ marginBottom: "0.75rem" }}>
                    Beta: for now, digital products (SaaS, apps, platforms) are the better choice. Other industries are
                    coming in the next release.
                  </p>
                )}
                <div className={styles.productTypeSelectWrapper} style={requiredFieldStyle(formData.productTypes.length === 0)}>
                  {/* Selected tags */}
                  {formData.productTypes.length > 0 && (
                    <div className={styles.selectedTagsRow}>
                      {formData.productTypes.map((t) => {
                        const opt = productTypeOptions.find((o) => o.value === t);
                        return (
                          <span key={t} className={styles.selectedTag}>
                            {opt?.label ?? t}
                            <button
                              type="button"
                              className={styles.selectedTagRemove}
                              onClick={() => handleProductTypeToggle(t)}
                              aria-label={`Remove ${opt?.label}`}
                            >
                              ×
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  )}
                  {/* [03.11 · В6] an honest note on an unchecked type — before the run */}
                  {typeStatusNotes.length > 0 && (
                    <div style={{ margin: "0.5rem 0", fontSize: "0.85rem", color: "#92400e", background: "#fffbeb",
                                  border: "1px solid #fcd34d", borderRadius: "8px", padding: "0.5rem 0.75rem" }}>
                      {typeStatusNotes.map(({ t, s }) => (
                        <div key={t}>
                          Beta: the type «{productTypeOptions.find((o) => o.value === t)?.label ?? t}» {s.text_en}.
                        </div>
                      ))}
                    </div>
                  )}
                  {/* Grouped checkbox panel */}
                  <div className={styles.productTypePanel}>
                    {Object.entries(productTypesByCategory).map(([category, opts]) => (
                      <div key={category} className={styles.productTypeCategoryBlock}>
                        <div className={styles.productTypeCategoryHeader}>{category}</div>
                        {opts.map((opt) => {
                          const checked = formData.productTypes.includes(opt.value);
                          return (
                            <label
                              key={opt.value}
                              className={`${styles.productTypeCheckLabel}${checked ? " " + styles.checkedItem : ""}`}
                            >
                              <input
                                type="checkbox"
                                className={styles.productTypeCheckbox}
                                checked={checked}
                                onChange={() => handleProductTypeToggle(opt.value)}
                              />
                              {opt.label}
                            </label>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
                {submitAttempted && formData.productTypes.length === 0 && (
                  <span style={fieldErrorTextStyle}>Select at least one option</span>
                )}
              </div>

              <div className={styles.section}>
                <h3>Market localization *</h3>
                <div className={styles.buttonGroup} style={requiredFieldStyle(!formData.localization)}>
                  {localizationOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={
                        formData.localization === option.value
                          ? styles.buttonActive
                          : styles.button
                      }
                      onClick={() =>
                        handleButtonSelect("localization", option.value)
                      }
                    >
                      {formData.localization === option.value && (
                        <FiCheck style={{ marginRight: "0.5rem" }} />
                      )}
                      {option.label}
                    </button>
                  ))}
                </div>
                {submitAttempted && !formData.localization && (
                  <span style={fieldErrorTextStyle}>Select an option</span>
                )}
              </div>

              <div className={styles.section}>
                <h3>Research goals * (multiple choice)</h3>
                <div className={styles.buttonGroup} style={requiredFieldStyle(formData.researchGoals.length === 0)}>
                  {researchGoalOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={
                        formData.researchGoals.includes(option.value)
                          ? styles.buttonActive
                          : styles.button
                      }
                      onClick={() => handleGoalToggle(option.value)}
                    >
                      {formData.researchGoals.includes(option.value) && (
                        <FiCheck style={{ marginRight: "0.5rem" }} />
                      )}
                      {option.label}
                    </button>
                  ))}
                </div>
                {submitAttempted && formData.researchGoals.length === 0 && (
                  <span style={fieldErrorTextStyle}>Select at least one option</span>
                )}
              </div>

              {/* === ТИП ПРЕДЛОЖЕНИЯ === */}
              <div className={styles.section}>
                <h3>Offering type *</h3>
                <p className={styles.formDescription} style={{ marginBottom: "0.75rem" }}>
                  Sets the pricing model (subscription / one-off / hourly) — drives competitor price analysis and audience
                </p>
                <div
                  className={styles.buttonGroup}
                  style={requiredFieldStyle(!formData.offeringType)}
                >
                  {offeringTypeOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={formData.offeringType === opt.value ? styles.buttonActive : styles.button}
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          offeringType: prev.offeringType === opt.value ? "" : opt.value,
                          offeringSubType: "",
                        }))
                      }
                    >
                      {formData.offeringType === opt.value && <FiCheck style={{ marginRight: "0.5rem" }} />}
                      <span>
                        <strong>{opt.label}</strong>
                        <span style={{ fontWeight: 400, marginLeft: "0.4rem", opacity: 0.75 }}>— {opt.desc}</span>
                      </span>
                    </button>
                  ))}
                </div>
                {submitAttempted && !formData.offeringType && (
                  <span style={fieldErrorTextStyle}>Select an offering type</span>
                )}

                {formData.offeringType && offeringSubTypeOptions[formData.offeringType].length > 0 && (
                  <div style={{ marginTop: "0.75rem" }}>
                    <label className={styles.label} style={{ marginBottom: "0.5rem" }}>Specify the type *</label>
                    <div
                      className={styles.buttonGroup}
                      style={requiredFieldStyle(!formData.offeringSubType)}
                    >
                      {offeringSubTypeOptions[formData.offeringType].map((sub) => (
                        <button
                          key={sub.value}
                          type="button"
                          className={formData.offeringSubType === sub.value ? styles.buttonActive : styles.button}
                          onClick={() => handleButtonSelect("offeringSubType", formData.offeringSubType === sub.value ? "" : sub.value)}
                        >
                          {formData.offeringSubType === sub.value && <FiCheck style={{ marginRight: "0.5rem" }} />}
                          {sub.label}
                        </button>
                      ))}
                    </div>
                    {submitAttempted && !formData.offeringSubType && (
                      <span style={fieldErrorTextStyle}>Specify the offering sub-type</span>
                    )}
                  </div>
                )}
              </div>

              {/* === ЦЕНОВОЙ СЕГМЕНТ === */}
              <div className={styles.section}>
                <h3>Price segment (optional)</h3>
                <p className={styles.formDescription} style={{ marginBottom: "0.75rem" }}>
                  Affects competitor and target-audience analysis
                </p>
                <div className={styles.buttonGroup}>
                  {/* explicit "none": the form restores the last request from localStorage, so a segment can arrive
                      pre-selected and the only way to clear it was re-clicking the active button (not discoverable) */}
                  <button
                    type="button"
                    className={formData.priceSegment === "" ? styles.buttonActive : styles.button}
                    onClick={() => setFormData((prev) => ({ ...prev, priceSegment: "" }))}
                  >
                    {formData.priceSegment === "" && <FiCheck style={{ marginRight: "0.5rem" }} />}
                    <span><strong>Not specified</strong></span>
                  </button>
                  {priceSegmentOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={formData.priceSegment === opt.value ? styles.buttonActive : styles.button}
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          priceSegment: prev.priceSegment === opt.value ? "" : opt.value,
                        }))
                      }
                    >
                      {formData.priceSegment === opt.value && <FiCheck style={{ marginRight: "0.5rem" }} />}
                      <span>
                        <strong>{opt.label}</strong>
                        <span style={{ fontWeight: 400, marginLeft: "0.4rem", opacity: 0.75 }}>— {opt.desc}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* === ПРОПУСКНАЯ СПОСОБНОСТЬ === */}
              <div className={styles.section}>
                <h3>What limits your throughput?</h3>
                <p className={styles.formDescription} style={{ marginBottom: "0.75rem" }}>
                  We need to understand your capacity, otherwise we cannot size your obtainable share. This is whatever hits the ceiling first.
                </p>
                <div className={styles.buttonGroup} style={requiredFieldStyle(!formData.capacityLimit)}>
                  {capacityLimitOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={formData.capacityLimit === opt.value ? styles.buttonActive : styles.button}
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          capacityLimit: opt.value,
                          capacityValue: opt.value === "none" ? "" : prev.capacityValue,
                        }))
                      }
                    >
                      {formData.capacityLimit === opt.value && <FiCheck style={{ marginRight: "0.5rem" }} />}
                      <span>
                        <strong>{opt.label}</strong>
                        <span style={{ fontWeight: 400, marginLeft: "0.4rem", opacity: 0.75 }}>— {opt.hint}</span>
                      </span>
                    </button>
                  ))}
                </div>
                {submitAttempted && !formData.capacityLimit && (
                  <span style={fieldErrorTextStyle}>Choose what limits your throughput</span>
                )}
                {formData.capacityLimit && formData.capacityLimit !== "none" && (
                  <div className={styles.formGroup} style={{ marginTop: "0.9rem" }}>
                    <label className={styles.label}>
                      How many exactly?{" "}
                      <span style={{ fontWeight: 400, opacity: 0.75 }}>
                        ({capacityLimitOptions.find((o) => o.value === formData.capacityLimit)?.unit})
                      </span>
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      name="capacityValue"
                      value={formData.capacityValue}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          capacityValue: e.target.value.replace(/[^0-9]/g, "").slice(0, 8),
                        }))
                      }
                      className={styles.input}
                      style={requiredFieldStyle(!/^[1-9][0-9]{0,7}$/.test(formData.capacityValue.trim()))}
                      placeholder="0"
                    />
                    {submitAttempted && !/^[1-9][0-9]{0,7}$/.test(formData.capacityValue.trim()) && (
                      <span style={fieldErrorTextStyle}>Enter a number — without it we cannot size your potential</span>
                    )}
                  </div>
                )}
              </div>

              {/* === ЧАСТОТА ПОКУПКИ (опционально; 17.10 · owner: hidden for digital products) === */}
              {!isDigitalForm && (
              <div className={styles.section}>
                <h3>How often a typical customer buys</h3>
                <p className={styles.formDescription} style={{ marginBottom: "0.75rem" }}>
                  Times per month: lessons, visits, hours, orders. Needed to compare a per-lesson or hourly price with competitors' monthly subscriptions. You may skip it — the service will use its own assumption and say so in the report.
                </p>
                <div className={styles.formGroup}>
                  <input
                    type="text"
                    inputMode="numeric"
                    name="purchaseFrequency"
                    value={formData.purchaseFrequency}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        purchaseFrequency: e.target.value.replace(/[^0-9]/g, "").slice(0, 4),
                      }))
                    }
                    className={styles.input}
                    placeholder="For example: 8"
                  />
                </div>
              </div>
              )}

              {/* === SCALE OF THE PLAN (17.10 · owner: wording agreed, option A2) === */}
              <div className={styles.section}>
                {/* [29.10 · owner «3. yes»] digital product — paying customers in the first year; physical — per working day */}
                <h3>How many customers will your business have — optional</h3>
                <p className={styles.formDescription} style={{ marginBottom: "0.75rem" }}>
                  Enter a number and a period: per day, per month or per year. The reachable market (SOM) is calculated from this number and competitors' prices. If left empty, the service estimates it and marks it as an estimate.
                </p>
                <div className={styles.formGroup} style={{ flexDirection: "row", gap: "0.5rem", alignItems: "center" }}>
                  <input
                    type="text"
                    inputMode="numeric"
                    name="plannedCustomersFirstYear"
                    value={formData.plannedCustomersFirstYear}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        plannedCustomersFirstYear: e.target.value.replace(/[^0-9]/g, "").slice(0, 9),
                      }))
                    }
                    className={styles.input}
                    placeholder="For example: 15"
                  />
                  {/* [07.11] период числа клиентов; по умолчанию: цифровой — за год, остальные — в день */}
                  <select
                    name="plannedCustomersPeriod"
                    value={formData.plannedCustomersPeriod || (isDigitalForm ? "year" : "day")}
                    onChange={(e) => setFormData((prev) => ({ ...prev, plannedCustomersPeriod: e.target.value }))}
                    className={styles.input}
                    style={{ maxWidth: "10rem" }}
                  >
                    <option value="day">per day</option>
                    <option value="month">per month</option>
                    <option value="year">per year</option>
                  </select>
                </div>
              </div>

              {/* === AVERAGE CHECK (13.10 · owner: path 1) === */}
              <div className={styles.section}>
                <h3>Planned average check — optional</h3>
                <p className={styles.formDescription} style={{ marginBottom: "0.75rem" }}>
                  {/* [08.11 · owner] the currency follows the location, as in the backend: a global market — US dollar, a local one — the country's currency */}
                  {isDigitalForm
                    ? "How much one customer pays on average — subscription or purchase."
                    : "How much one customer pays on average per visit or order."}{" "}
                  The amount is in the report currency: US dollars for a global market, the country's currency for a local one.{" "}
                  If the service finds the market's average check, the obtainable market volume uses the market and
                  your check is shown for comparison. If the market check is not found, it is calculated on your check.
                </p>
                <div className={styles.formGroup} style={{ flexDirection: "row", alignItems: "center", gap: "0.5rem" }}>
                  <span style={{ fontWeight: 600, fontSize: "1.1rem", whiteSpace: "nowrap" }}
                        title={checkCurrency ? checkCurrency.code : "The currency is set once the country and market scale are chosen"}>
                    {checkCurrency ? checkCurrency.symbol : "—"}
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    name="plannedAvgCheck"
                    value={formData.plannedAvgCheck}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        plannedAvgCheck: e.target.value.replace(/[^0-9]/g, "").slice(0, 7),
                      }))
                    }
                    className={styles.input}
                    placeholder="For example: 25"
                  />
                </div>
              </div>

              <div className={styles.section}>
                <h3>Additional information</h3>
                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Target audience (optional)
                  </label>
                  <textarea
                    name="targetAudience"
                    value={formData.targetAudience}
                    onChange={handleInputChange}
                    className={styles.textarea}
                    placeholder="Describe how you picture your target audience..."
                    rows={3}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Known competitors (optional)
                  </label>
                  <input
                    type="text"
                    name="competitors"
                    value={formData.competitors}
                    onChange={handleInputChange}
                    className={styles.input}
                    placeholder="e.g., Starbucks, local coffee shop"
                  />
                </div>
              </div>
              </>)} {/* /(!isSubmitting || isResearchPaused) */}

              {/* [07.11 · владелец «да, чекбокс»] объект исследования — до старта */}
              {!isSubmitting && !isResearchPaused && (
                <div className={styles.section}>
                  <label style={{ display: "flex", alignItems: "flex-start", gap: "8px", cursor: "pointer",
                    fontSize: "0.95rem", lineHeight: 1.4 }}>
                    <input type="checkbox" checked={objectChecked}
                      disabled={isInterpreting || Boolean(objectChoice) || getMissingRequiredFields().length > 0}
                      onChange={(e) => {
                        setObjectChecked(e.target.checked);
                        if (e.target.checked) { wakeUserService(); void runObjectInterpretation(); }
                        else { setObjectConfirmed(null); setObjectFailed(false); setObjectSig(null); setChannelOwner(null); }
                      }}
                      style={{ marginTop: "3px", flexShrink: 0 }} />
                    <span>
                      I have provided everything I know about my business — identify the object of research
                      {isInterpreting && (<><br /><span style={{ color: "#0785f6" }}>Identifying the object of research…</span></>)}
                      {objectConfirmed && (<><br /><strong>Object of research: {objectConfirmed.label}</strong>
                        {objectConfirmed.unit_of_sale ? ` — ${objectConfirmed.unit_of_sale}` : ""}</>)}
                      {objectFailed && (<><br /><span style={{ color: "#b45309" }}>The object could not be identified — the research will use the form fields (the cover will say so).</span></>)}
                      {!objectChecked && getMissingRequiredFields().length > 0 && (<><br /><span style={{ color: "#64748b", fontSize: "0.85rem" }}>
                        First fill in the required fields: {getMissingRequiredFields().map((f) => f.label).join(", ")}</span></>)}
                    </span>
                  </label>
                </div>
              )}

              {/* Privacy Policy consent */}
              {!isSubmitting && !isResearchPaused && (
                <div className={styles.section}>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "8px",
                      cursor: "pointer",
                      fontSize: "0.9rem",
                      lineHeight: 1.4,
                      ...(submitAttempted && !privacyAccepted
                        ? { outline: "2px solid #ef4444", outlineOffset: "4px", borderRadius: "6px" }
                        : {}),
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={privacyAccepted}
                      onChange={(e) => setPrivacyAccepted(e.target.checked)}
                      style={{ marginTop: "3px", flexShrink: 0 }}
                    />
                    <span>
                      I have read and agree to the{" "}
                      <a
                        href="/en/privacy"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "#0785f6", textDecoration: "underline" }}
                      >
                        terms of service
                      </a>
                    </span>
                  </label>
                  {submitAttempted && !privacyAccepted && (
                    <span style={fieldErrorTextStyle}>
                      Consent is required to start the research
                    </span>
                  )}
                </div>
              )}

              {!isResearchPaused ? (
                <div className={styles.submitActionsRow}>
                  <button
                    type="submit"
                    className={styles.submitButton}
                    disabled={isSubmitting || isInterpreting || Boolean(objectChoice) || !(objectConfirmed || objectFailed) || !healthStatus?.all_ready}
                    title={!(objectConfirmed || objectFailed) ? "Confirm the object of research first" : undefined}
                  >
                    {isSubmitting ? (
                      <>
                        <div className={styles.spinner} />
                        Collecting and analyzing data ...
                      </>
                    ) : isInterpreting ? (
                      <>
                        <div className={styles.spinner} />
                        Identifying the object of research…
                      </>
                    ) : isLoadingHealth && !healthStatus ? (
                      <>
                        <div className={styles.spinner} />
                        Checking readiness…
                      </>
                    ) : healthWarmingUp ? (
                      <>
                        <div className={styles.spinner} />
                        Service is starting…
                      </>
                    ) : !healthStatus?.all_ready ? (
                      <>
                        <FiAlertCircle />
                        System not ready
                      </>
                    ) : (
                      <>
                        <FiBarChart2 />
                        Start research
                      </>
                    )}
                  </button>

                  {isSubmitting && (
                    <button
                      type="button"
                      className={styles.stopButton}
                      onClick={handlePauseResearch}
                    >
                      Stop
                    </button>
                  )}
                </div>
              ) : (
                <div className={styles.pausedActionsRow}>
                  {/* Сообщение о паузе */}
                  <div className={styles.pauseInfoBanner}>
                    <span style={{ fontSize: "1.15rem" }}>⏸</span>
                    <div>
                      <strong>Research paused</strong>
                      <p>
                        The backend keeps running — no data is lost.
                        The session is kept <strong>for up to 1 hour</strong>. Click “Resume”
                        to return to the results, or “Edit request” to
                        change the parameters and start a new research.
                      </p>
                    </div>
                  </div>
                  <div className={styles.pausedButtons}>
                    <button
                      type="button"
                      className={styles.resumeButton}
                      onClick={handleResumeResearch}
                    >
                      ▶ Resume research
                    </button>
                    <button
                      type="button"
                      className={styles.restartButton}
                      onClick={handleRestartResearch}
                    >
                      ✎ Edit request
                    </button>
                  </div>
                </div>
              )}
              </fieldset>
            </form>
          </div>
        </div>

        {researchStatus && researchStatus.status !== "completed" && (() => {
          const pipeline = researchStatus.pipeline_status;
          const progressPct = pipeline?.progress ?? researchStatus.progress ?? 0;
          const elapsedMin = Math.floor(elapsedSeconds / 60);
          const etaMin = progressPct > 5
            ? Math.ceil(elapsedMin / progressPct * (100 - progressPct))
            : null;

          const WAVE_LABELS: Record<number, string> = {
            1: "Data collection (5 agents)",
            2: "Review & validation",
          };
          const WAVE_AGENTS: Record<number, string[]> = {
            1: ["MarketSizingAgent", "CompetitorAnalysisAgent", "TargetAudienceAgent", "TrendsAnalysisAgent", "ConsumerInsightsAgent"],
            2: ["ValidationAgent"],
          };
          const AGENT_DISPLAY: Record<string, string> = {
            "MarketSizingAgent":       "Market analysis (TAM, SAM, obtainable volume)",
            "CompetitorAnalysisAgent": "Competitive analysis",
            "TargetAudienceAgent":     "Target audience",
            "TrendsAnalysisAgent":     "Trends & drivers",
            "ConsumerInsightsAgent":   "Consumer insights",
            "ValidationAgent":         "Data validation",
          };
          const STATUS_ICON: Record<string, string> = {
            waiting:   "○",
            running:   "▶",
            completed: "✅",
            timeout:   "⚠",
            failed:    "✗",
          };
          const STATUS_COLOR: Record<string, string> = {
            waiting:   "#4b7ab0",
            running:   "#60a5fa",
            completed: "#4ade80",
            timeout:   "#fb923c",
            failed:    "#f87171",
          };

          const agentMap: Record<string, PipelineAgent> = {};
          (pipeline?.agents ?? []).forEach(a => { agentMap[a.name] = a; });

          // ── Палитра терминала (как в descriptionPage HERO) ──────────────
          const T = {
            bg:        "#0f1f2a",
            headerBg:  "#0b1a21",
            border:    "#01346e",
            textMain:  "rgba(236,246,255,0.90)",
            textDim:   "#4b7ab0",
            textMuted: "rgba(236,246,255,0.55)",
            accent:    "#8bc4ff",
            green:     "#7dd36e",
            orange:    "#f97316",
            red:       "#ef4444",
            mono:      '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace',
          } as const;

          return (
            <div className={styles.progressSection}>
              {/* ── TERMINAL CARD ───────────────────────────────────────────── */}
              <div style={{
                background: T.bg,
                borderRadius: 14,
                border: `1px solid ${T.border}`,
                boxShadow: "0 12px 32px rgba(1,52,110,0.22)",
                overflow: "hidden",
              }}>

                {/* ── TITLE BAR ── */}
                <div style={{
                  background: T.headerBg,
                  padding: "0.65rem 1.1rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderBottom: `1px solid rgba(1,52,110,0.5)`,
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    {/* Traffic-light dots */}
                    <span style={{ width: 9, height: 9, borderRadius: "50%", background: T.red,    display: "inline-block" }} />
                    <span style={{ width: 9, height: 9, borderRadius: "50%", background: "#f59e0b", display: "inline-block" }} />
                    <span style={{ width: 9, height: 9, borderRadius: "50%", background: T.green,  display: "inline-block" }} />
                    <span style={{ color: T.accent, fontSize: "0.82rem", fontWeight: 600, marginLeft: "0.5rem", fontFamily: T.mono }}>
                      AI Research Log
                    </span>
                  </div>
                  <span style={{ color: T.textDim, fontSize: "0.78rem", fontFamily: T.mono, fontVariantNumeric: "tabular-nums" }}>
                    {String(Math.floor(elapsedSeconds / 60)).padStart(2, "0")}:{String(elapsedSeconds % 60).padStart(2, "0")}
                  </span>
                </div>

                {/* ── PROGRESS BAR ── */}
                <div style={{ padding: "0.75rem 1.25rem 0", background: "rgba(11,26,33,0.6)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <div style={{ flex: 1, height: 5, background: "rgba(1,52,110,0.35)", borderRadius: 3 }}>
                      <div style={{
                        height: "100%", width: `${progressPct}%`,
                        background: `linear-gradient(90deg, #0683f5, ${T.accent})`,
                        borderRadius: 3, transition: "width 0.6s ease",
                        boxShadow: `0 0 8px ${T.accent}55`,
                      }} />
                    </div>
                    <span style={{ color: T.accent, fontSize: "0.9rem", fontWeight: 700, fontFamily: T.mono, minWidth: "2.8rem" }}>
                      {progressPct}%
                    </span>
                  </div>
                  <div style={{ color: T.textMuted, fontSize: "0.82rem", marginTop: "0.4rem", fontFamily: T.mono }}>
                    {researchStatus.current_stage}
                    {etaMin !== null && etaMin > 0 && ` — ~${etaMin} min`}
                  </div>
                </div>

                {/* [A3/Ш8] Preliminary findings — shown mid-run, PRE-validation, always labeled */}
                {(researchStatus.partial_findings?.competitors?.length ?? 0) > 0 && (
                  <div style={{ padding: "0.75rem 1.25rem 0", fontFamily: T.mono }}>
                    <div style={{
                      fontSize: "0.72rem", color: T.textDim, fontWeight: 700,
                      textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: "0.4rem",
                    }}>
                      Found so far · being verified
                      {typeof researchStatus.partial_findings!.elapsed_s === "number" &&
                        ` · in ${Math.round(researchStatus.partial_findings!.elapsed_s!)}s`}
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                      {researchStatus.partial_findings!.competitors.slice(0, 10).map((c, i) => (
                        <span key={`${c.name}-${i}`} style={{
                          fontSize: "0.78rem", color: T.textMuted,
                          border: "1px solid rgba(1,52,110,0.35)", borderRadius: 4, padding: "0.15rem 0.5rem",
                        }}>
                          {c.name}
                        </span>
                      ))}
                      {researchStatus.partial_findings!.count > 10 && (
                        <span style={{ fontSize: "0.78rem", color: T.textDim, padding: "0.15rem 0.3rem" }}>
                          +{researchStatus.partial_findings!.count - 10}
                        </span>
                      )}
                    </div>
                    <div style={{ color: T.textDim, fontSize: "0.72rem", marginTop: "0.4rem" }}>
                      Raw candidate list before verification — some will drop out of the final report.
                    </div>
                  </div>
                )}

                {/* ── BODY ── */}
                <div style={{ padding: "0.9rem 1.25rem 1.1rem", fontFamily: T.mono }}>

                  {/* Waves + agents */}
                  {pipeline ? (
                    <div>
                      {[1, 2].map(wave => {
                        const waveAgentNames = WAVE_AGENTS[wave] ?? [];
                        const hasAnyActivity = waveAgentNames.some(n => agentMap[n]);
                        if (!hasAnyActivity && wave > (pipeline.wave_current ?? 1)) return null;
                        return (
                          <div key={wave} style={{ marginBottom: "0.75rem" }}>
                            <div style={{
                              fontSize: "0.72rem", color: T.textDim, fontWeight: 700,
                              textTransform: "uppercase", letterSpacing: "0.12em",
                              marginBottom: "0.4rem", borderBottom: `1px solid rgba(1,52,110,0.3)`,
                              paddingBottom: "0.2rem",
                            }}>
                              ── Stage {wave}: {WAVE_LABELS[wave]}
                            </div>
                            {waveAgentNames.map(agentName => {
                              const agent = agentMap[agentName];
                              const status = agent?.status ?? "waiting";
                              const icon = STATUS_ICON[status] ?? "○";
                              const color = STATUS_COLOR[status] ?? T.textDim;
                              const elapsed = agent?.elapsed_s;
                              const isRunning = status === "running";
                              return (
                                <div key={agentName} style={{
                                  display: "flex", alignItems: "center", gap: "0.6rem",
                                  padding: "0.22rem 0.35rem",
                                  borderRadius: 5,
                                  marginBottom: "0.1rem",
                                  background: isRunning ? "rgba(96,165,250,0.07)" : "transparent",
                                  fontSize: "0.95rem",
                                }}>
                                  <span style={{ color, fontWeight: 700, minWidth: "1.1rem", fontSize: status === "completed" ? "1.0rem" : "0.85rem", textAlign: "center" }}>
                                    {icon}
                                  </span>
                                  <span style={{
                                    color: status === "waiting" ? T.textDim : T.textMain,
                                    fontWeight: status === "completed" ? 600 : 400,
                                  }}>
                                    {AGENT_DISPLAY[agentName] ?? agentName}
                                  </span>
                                  {isRunning && (
                                    <span style={{ marginLeft: "0.4rem", color: "#60a5fa", fontSize: "0.78rem", animation: "none" }}>
                                      ● running...
                                    </span>
                                  )}
                                  {elapsed != null && elapsed > 0 && (
                                    <span style={{ marginLeft: "auto", color: status === "completed" ? T.green : T.textDim, fontSize: "0.78rem" }}>
                                      {elapsed < 60 ? `${Math.round(elapsed)}s` : `${(elapsed / 60).toFixed(1)}m`}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    /* Fallback: простой список 6 этапов */
                    <div>
                      {([
                        [10, "Market analysis (TAM, SAM, obtainable volume)"],
                        [30, "Competitive analysis"],
                        [50, "Target audience"],
                        [70, "Trends & drivers"],
                        [85, "Consumer insights"],
                        [95, "Data validation"],
                      ] as [number, string][]).map(([threshold, label], idx) => {
                        const done = progressPct >= threshold;
                        return (
                          <div key={idx} style={{
                            display: "flex", alignItems: "center", gap: "0.6rem",
                            padding: "0.22rem 0.35rem", borderRadius: 5, fontSize: "0.95rem",
                            marginBottom: "0.1rem",
                          }}>
                            <span style={{ color: done ? T.green : T.textDim, fontWeight: 700, fontSize: done ? "1.0rem" : "0.85rem", minWidth: "1.1rem", textAlign: "center" }}>
                              {done ? "✅" : "○"}
                            </span>
                            <span style={{ color: done ? T.textMain : T.textDim, fontWeight: done ? 600 : 400 }}>
                              {label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Live event feed */}
                  {pipeline && pipeline.events && pipeline.events.length > 0 && (
                    <div style={{ marginTop: "0.8rem", borderTop: `1px solid rgba(1,52,110,0.4)`, paddingTop: "0.6rem" }}>
                      <div style={{ fontSize: "0.72rem", color: T.textDim, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: "0.4rem" }}>
                        ── Events
                      </div>
                      {pipeline.events.slice(-5).map((ev, i) => (
                        <div key={i} style={{ fontSize: "0.82rem", color: ev.level === "warn" ? T.orange : T.textMuted, padding: "0.1rem 0", display: "flex", gap: "0.6rem" }}>
                          <span style={{ color: T.textDim, minWidth: "3.5rem", flexShrink: 0 }}>{ev.time}</span>
                          <span>{ev.text}</span>
                        </div>
                      ))}
                      <div style={{ color: T.accent, fontSize: "0.9rem", marginTop: "0.3rem" }}>▮</div>
                    </div>
                  )}

                  {/* Research ID */}
                  <div style={{ marginTop: "0.7rem", fontSize: "0.76rem", color: T.textDim, letterSpacing: "0.04em" }}>
                    ID: {researchId}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
          </>
        )}

        {enhancedReport && (
          <div className={styles.resultsSection}>
            <div className={styles.resultsCard}>
              <div className={styles.resultsHeader}>
                <h2>Market research report</h2>
                <p className={styles.reportSubtitle}>{buildCompletionSubtitle()}</p>
              </div>
              <div className={styles.resultsBody}>
                <div className={styles.section} style={{ textAlign: "center", padding: "1.5rem 1rem 0.5rem" }}>
                  <p style={{ fontSize: "1.2rem", color: "#1e6078", fontWeight: 600, marginBottom: "1rem" }}>
                    ✅ Your market research report is ready!
                  </p>
                  {/* Краткий preview из executive summary */}
                  {buildExecutiveSummaryPreview().length > 0 && (
                    <ul style={{ listStyle: "none", padding: 0, margin: "0 auto", maxWidth: 600, textAlign: "left" }}>
                      {buildExecutiveSummaryPreview().map((line, i) => (
                        <li key={i} style={{ fontSize: "0.95rem", color: "#374151", padding: "0.3rem 0", borderLeft: "3px solid #D04A02", paddingLeft: "0.75rem", marginBottom: "0.4rem" }}>
                          {line}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className={styles.section}>
                  <div className={styles.downloadButtons}>
                    <button
                      className={styles.downloadButton}
                      onClick={() => handleDownload("docx")}
                      disabled={!!downloadingFormat}
                      style={downloadingFormat === "docx" ? { opacity: 0.7, cursor: "wait" } : undefined}
                    >
                      {downloadingFormat === "docx" ? (
                        <><FiDownload className={styles.spinIcon} /> Downloading report...</>
                      ) : (
                        <><FiFile /> Download DOCX</>
                      )}
                    </button>
                    <button
                      className={styles.downloadButton}
                      onClick={() => handleDownload("pdf")}
                      disabled={!!downloadingFormat}
                      style={{ backgroundColor: "#dc2626", ...(downloadingFormat === "pdf" ? { opacity: 0.7, cursor: "wait" } : {}) }}
                    >
                      {downloadingFormat === "pdf" ? (
                        <><FiDownload className={styles.spinIcon} /> Downloading report...</>
                      ) : (
                        <><FiDownload /> Download PDF</>
                      )}
                    </button>
                  </div>
                  {accountNote}
                </div>
                <div className={styles.resetSection}>
                  <button
                    className={styles.resetButton}
                    onClick={() =>
                      handleReset({ preserveFormData: true, useSavedFormData: true })
                    }
                  >
                    <FiRefreshCw /> Run another research
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        {researchReport && !enhancedReport && (
          <div className={styles.resultsSection}>
            <div className={styles.resultsCard}>
              <div className={styles.resultsHeader}>
                <h2>Market research report</h2>
                <p className={styles.reportSubtitle}>{buildCompletionSubtitle()}</p>
              </div>
              <div className={styles.resultsBody}>
                {/* СООБЩЕНИЕ: ОТЧЕТ ГОТОВ */}
                <div className={styles.section}>
                  <p style={{ fontSize: '1.2rem', textAlign: 'center', padding: '2rem 1rem', color: '#1e6078', fontWeight: 600 }}>
                    ✅ Your market research report is ready!
                  </p>
                </div>

                {/* КНОПКИ СКАЧИВАНИЯ */}
                <div className={styles.section}>
                  <div className={styles.downloadButtons}>
                    <button
                      className={styles.downloadButton}
                      onClick={() => handleDownload("docx")}
                      disabled={!!downloadingFormat}
                      style={downloadingFormat === "docx" ? { opacity: 0.7, cursor: "wait" } : undefined}
                    >
                      {downloadingFormat === "docx" ? (
                        <><FiDownload className={styles.spinIcon} /> Downloading report...</>
                      ) : (
                        <><FiFile /> Download DOCX</>
                      )}
                    </button>
                    <button
                      className={styles.downloadButton}
                      onClick={() => handleDownload("pdf")}
                      disabled={!!downloadingFormat}
                      style={{ backgroundColor: "#dc2626", ...(downloadingFormat === "pdf" ? { opacity: 0.7, cursor: "wait" } : {}) }}
                    >
                      {downloadingFormat === "pdf" ? (
                        <><FiDownload className={styles.spinIcon} /> Downloading report...</>
                      ) : (
                        <><FiDownload /> Download PDF</>
                      )}
                    </button>
                  </div>
                  {accountNote}
                </div>
                <div className={styles.resetSection}>
                  <button
                    className={styles.resetButton}
                    onClick={() =>
                      handleReset({ preserveFormData: true, useSavedFormData: true })
                    }
                  >
                    <FiRefreshCw /> Run another research
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {isCompletedView && researchId && (
          <div ref={gradeRef}>
            <Grade sessionId={researchId} />
            {/* [24.12.2026 · owner «pricing — 2 + 1»] separate from the rating: price question, sent as its own event */}
            <PriceQuestion locale="en" researchId={researchId} />
          </div>
        )}

        {!isCompletedView && (
          <div className={styles.disclaimer}>
            <p>
              <strong>Important:</strong> This is a beta version of the service.
              Results may be incomplete. The service uses AI agents and live web
              search to gather and verify data.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}


