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
import { FaGoogleDrive } from "react-icons/fa";

// Google OAuth client for the "Add to Google Drive" action (browser-side upload via Drive API).
// Set NEXT_PUBLIC_GOOGLE_CLIENT_ID in Vercel (OAuth 2.0 Client ID, type "Web application", Drive API
// enabled, this site added to Authorized JavaScript origins). Empty → the Drive button self-disables.
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

// [MVP-SCOPE 2026-08-20] PDF download deferred to backlog: server-side DOCX→PDF needs a converter
// (LibreOffice/Gotenberg ≥1GB RAM) that doesn't fit Heroku's slug/free tiers. DOCX + "Add to Google
// Drive" (Drive exports DOCX→PDF natively) cover the need. Backend PDF code stays (gated by
// GOTENBERG_URL); flip this flag to true + point GOTENBERG_URL at a Gotenberg service to re-enable.
const SHOW_PDF_DOWNLOAD = false;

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
  "Сервис запускается после простоя — обычно до минуты. Кнопка станет активной сама, данные формы сохранены.";

// [ТЗ-5.2] Active-research handle persisted OUTSIDE React state (localStorage) so closing or
// reloading the tab does not lose a running job. Backend job state survives in Redis and is
// reachable by research_id; on mount we reconnect and either resume polling or show the report.
// Fail-safe: every localStorage access is guarded (SSR / private-mode / quota → no crash).
const ACTIVE_RESEARCH_KEY = "marketResearch:activeResearch:ru";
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

// Predefined countries: value=English (sent to API/geocoding), label=Russian (shown to user)
// Sorted by Russian label. English value ensures DRA queries don't need geocoding for country part.
const COUNTRIES = [
  { value: "Australia", label: "Австралия" },
  { value: "Austria", label: "Австрия" },
  { value: "Azerbaijan", label: "Азербайджан" },
  { value: "Argentina", label: "Аргентина" },
  { value: "Armenia", label: "Армения" },
  { value: "Bangladesh", label: "Бангладеш" },
  { value: "Belarus", label: "Беларусь" },
  { value: "Belgium", label: "Бельгия" },
  { value: "Bulgaria", label: "Болгария" },
  { value: "Brazil", label: "Бразилия" },
  { value: "UK", label: "Великобритания" },
  { value: "Hungary", label: "Венгрия" },
  { value: "Vietnam", label: "Вьетнам" },
  { value: "Germany", label: "Германия" },
  { value: "Greece", label: "Греция" },
  { value: "Georgia", label: "Грузия" },
  { value: "Denmark", label: "Дания" },
  { value: "Egypt", label: "Египет" },
  { value: "Israel", label: "Израиль" },
  { value: "India", label: "Индия" },
  { value: "Indonesia", label: "Индонезия" },
  { value: "Ireland", label: "Ирландия" },
  { value: "Spain", label: "Испания" },
  { value: "Italy", label: "Италия" },
  { value: "Kazakhstan", label: "Казахстан" },
  { value: "Canada", label: "Канада" },
  { value: "China", label: "Китай" },
  { value: "Colombia", label: "Колумбия" },
  { value: "South Korea", label: "Корея (Южная)" },
  { value: "Kyrgyzstan", label: "Кыргызстан" },
  { value: "Latvia", label: "Латвия" },
  { value: "Lithuania", label: "Литва" },
  { value: "Malaysia", label: "Малайзия" },
  { value: "Mexico", label: "Мексика" },
  { value: "Moldova", label: "Молдова" },
  { value: "Morocco", label: "Марокко" },
  { value: "Netherlands", label: "Нидерланды" },
  { value: "New Zealand", label: "Новая Зеландия" },
  { value: "Norway", label: "Норвегия" },
  { value: "UAE", label: "ОАЭ" },
  { value: "Pakistan", label: "Пакистан" },
  { value: "Peru", label: "Перу" },
  { value: "Philippines", label: "Филиппины" },
  { value: "Poland", label: "Польша" },
  { value: "Portugal", label: "Португалия" },
  { value: "Romania", label: "Румыния" },
  { value: "Russia", label: "Россия" },
  { value: "Saudi Arabia", label: "Саудовская Аравия" },
  { value: "Serbia", label: "Сербия" },
  { value: "Singapore", label: "Сингапур" },
  { value: "Slovakia", label: "Словакия" },
  { value: "USA", label: "США" },
  { value: "Tajikistan", label: "Таджикистан" },
  { value: "Thailand", label: "Таиланд" },
  { value: "Taiwan", label: "Тайвань" },
  { value: "Tanzania", label: "Танзания" },
  { value: "Tunisia", label: "Тунис" },
  { value: "Turkey", label: "Турция" },
  { value: "Uzbekistan", label: "Узбекистан" },
  { value: "Ukraine", label: "Украина" },
  { value: "Finland", label: "Финляндия" },
  { value: "France", label: "Франция" },
  { value: "Croatia", label: "Хорватия" },
  { value: "Czech Republic", label: "Чехия" },
  { value: "Chile", label: "Чили" },
  { value: "Switzerland", label: "Швейцария" },
  { value: "Sweden", label: "Швеция" },
  { value: "Sri Lanka", label: "Шри-Ланка" },
  { value: "Estonia", label: "Эстония" },
  { value: "South Africa", label: "ЮАР" },
  { value: "Japan", label: "Япония" },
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
// [06.11 · владелец: паттерн исследования п.2–4] объект исследования — окно «Мы определили объект исследования как…»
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
  creator?: boolean; // [02.12 · владелец «а»] группа К (канал на YouTube): окно спрашивает «кто ведёт канал» // [22.11 · Ш4.2] примечание сервиса (канал на чужой площадке) — текст кода с источником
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

// [A3/Ш8] Сырые находки, всплывающие ВО ВРЕМЯ прогона (первый конкурент < 3 мин). Только для показа:
// список ДО валидации (воронка 21→2 — норма), часть отсеется в итоговом отчёте → всегда с пометкой
// «проверяется» (решение владельца O2). Бэкенд отдаёт null, если флаг выключен.
interface PartialFindings {
  competitors: { name: string; website?: string; source?: string }[];
  count: number;
  as_of_stage?: string;
  elapsed_s?: number | null;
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

// [17.10 · владелец] бета для тестеров — только цифровые продукты (физические ниши ещё не готовы)
// [21.10 · владелец] все типы снова доступны; над списком — подсказка «лучше цифровые, остальные — в следующем релизе»
const DIGITAL_ONLY_BETA = false;
const BETA_DIGITAL_HINT = true;

// Цифровые типы продукта — одно место: маршрут исследования (handleSubmit) и показ полей формы.
const DIGITAL_PRODUCT_TYPES: ProductType[] = [
  "saas_b2b", "saas_b2c", "cloud_platform", "digital_apps", "marketplace", "p2p_platform",
] as ProductType[];

export default function MarketResearchPage() {
  const productNameInputRef = useRef<HTMLInputElement>(null);
  const LAST_REQUEST_FORM_DATA_KEY = "marketResearch:lastRequestFormData:ru";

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
  // [17.10 · владелец] цифровой продукт (среди отмеченных есть цифровой тип) — поле «Как часто покупает» скрыто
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
  // [06.11 · владелец] разбор запроса до запуска: кнопка неактивна, значок ожидания; затем окно подтверждения объекта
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
    selected: number; // индекс варианта; -1 — «свой вариант»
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

  // Ref на карточку результата — чтобы после завершения исследования гарантированно
  // прокрутить экран к сообщению "отчёт успешно сформирован" на ЛЮБОМ вьюпорте
  // (во время ожидания пользователь мог быть проскроллен вниз к пайплайну).
  const resultsRef = useRef<HTMLDivElement>(null);

  // Как только появляется завершённый отчёт — плавно скроллим к карточке результата.
  // requestAnimationFrame гарантирует, что DOM карточки уже смонтирован до скролла.
  useEffect(() => {
    if (!isCompletedView) return;
    const raf = requestAnimationFrame(() => {
      const node = resultsRef.current;
      if (node) {
        node.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        // Fallback: карточка рендерится у верха страницы (форма/пайплайн скрыты).
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [isCompletedView]);

  const buildCompletionSubtitle = () => {
    const productName =
      enhancedReport?.product_name || formData.productName || "Маркетинговый отчет";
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
  // Google Drive upload state (browser-side, via Google Identity Services + Drive API).
  const [driveState, setDriveState] = useState<"idle" | "uploading" | "done" | "error">("idle");
  const [driveFileUrl, setDriveFileUrl] = useState<string | null>(null);
  const gisReadyRef = useRef<boolean>(false);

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
            `Исследование не удалось выполнить: ${
              status.error || status.current_stage || "Неизвестная ошибка"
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
    // пока сервис просыпается, ответ идёт до ~20 с — частый опрос не должен копить параллельные запросы
    if (healthInFlightRef.current && !manualRefresh) return;
    healthInFlightRef.current = true;
    try {
      if (manualRefresh) {
        setIsRefreshingHealth(true);
      }
      // HARDCODED FOR NOW - env var not working
      const healthApiBaseUrl = API_BASE;
      // [28.11] кнопка «обновить» спрашивает мимо кэша сервиса (fresh=1), обычный опрос — общий результат на 60 с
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

  // [03.11 · владелец В6] статус проверки качества типа продукта на бете — ДО запуска; тот же список, что обложка отчёта
  // (MRS app/data/beta_type_status.json). Сервис не ответил (старая версия, сбой) — пометок нет, форма работает как раньше.
  type TypeStatusEntry = { status: string; text_ru: string; text_en: string };
  const [typeStatus, setTypeStatus] = useState<{ types: Record<string, TypeStatusEntry>; default: TypeStatusEntry } | null>(null);
  useEffect(() => {
    fetch(`${API_BASE}/api/v1/research/type-status`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && d.types && d.default) setTypeStatus(d); })
      .catch(() => {});
  }, []);
  // [08.11 · владелец «средний чек — подставлять из локации по правилам»] валюта поля чека = валюта, в которой бэкенд
  // читает чек (resolve_currency: глобальный рынок → $, местный → валюта страны). Сервис не ответил — символа нет,
  // остаётся текст «в валюте отчёта».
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
        .filter((x) => x.s.status !== "checked" && x.s.text_ru)
    : [];

  // [25.10 · «Г»] агент поиска просыпается после простоя (бэкенд отдаёт warming_up) — это не поломка
  const healthWarmingUp = !!healthStatus && !healthStatus.all_ready && healthStatus.warming_up === true;

  // [28.11 · владелец «если нет доступа ко всем сервисам — не давать заполнять поля»] одна готовность сервиса (readiness:
  // ready / warming / blocked + причины RU/EN). Пока не «готово» (или сервис не ответил) — поля формы заблокированы, а не
  // только кнопка запуска. Во время исследования и на паузе форма не блокируется. Старый сервис без readiness — по all_ready.
  const readiness = healthStatus?.readiness;
  const readinessBlocking: string[] = (readiness?.blocking || []).map((b: { ru: string }) => b.ru);
  const readinessWarming: string[] = (readiness?.warming || []).map((w: { ru: string }) => w.ru);
  const readinessNotes: string[] = healthStatus?.all_ready
    ? (readiness?.warnings || [])
        .filter((w: { applies_to?: string }) => w.applies_to !== "physical" || !isDigitalForm)
        .map((w: { ru: string }) => w.ru)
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

  // сообщение «запускается» от нажатой кнопки уходит само, как только система готова
  useEffect(() => {
    if (healthStatus?.all_ready) setError((e) => (e === WARMING_UP_MESSAGE ? null : e));
  }, [healthStatus?.all_ready]);

  // Первая проверка дольше 5 с — сервис просыпается после простоя (до ~20 с), объясняем ожидание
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
            `Исследование не удалось выполнить: ${
              status.error || status.current_stage || "Неизвестная ошибка"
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
    retail_fmcg: "Розница и FMCG",
    fashion_apparel: "Мода и одежда",
    electronics: "Магазины электроники и гаджетов",
    food_beverage: "Food & Beverage",
    digital_apps: "Цифровые приложения",
    manufacturing: "Производство",
    wholesale_trade: "Оптовая торговля",
    corporate_solutions: "Корпоративные решения",
    business_tech: "Технологии для бизнеса",
    marketplace: "Маркетплейс / Платформа",
    p2p_platform: "P2P Платформа",
    saas_b2b: "B2B SaaS / Онлайн-сервис для бизнеса",
    saas_b2c: "B2C SaaS / Онлайн-сервис для частных лиц",
    cloud_platform: "Облачная платформа",
    industrial_equipment: "Промышленное оборудование",
    logistics: "Логистика",
    construction: "Строительство и подрядчики",
    energy: "Энергетика",
    agriculture: "Сельское хозяйство",
    consulting: "Консалтинг",
    healthcare: "Медицина и клиники",
    education: "Образование",
    tourism_hospitality: "Туризм и гостиничный бизнес",
    financial_services: "Финансовые услуги",
    horeca: "HoReCa",
    professional_services: "Профессиональные услуги",
    wellness_fitness: "Фитнес и Велнес",
    beauty_personal_care: "Красота и уход",
    home_services: "Дом и быт: клининг, ремонт, бытовые услуги",
    legal_services: "Юридические услуги",
    pet_services: "Зоотовары и ветеринария",
    entertainment_media: "Развлечения и медиа (онлайн)",
    real_estate: "Недвижимость",
    transport_mobility: "Транспорт: такси, каршеринг, мобильность",
    auto_services: "Автосервис и уход за автомобилем",
    electronics_repair: "Ремонт техники и сервисные центры",
    clothing_repair: "Ателье и ремонт одежды",
    event_services: "Организация мероприятий",
    furniture_interior: "Мебель, интерьер и декор",
    pharmacy_optics: "Аптека и оптика",
    pet_grooming: "Студия груминга",
    childcare: "Детские центры и сады",
    photography_studio: "Фотостудии и видеопродакшн",
    car_dealership: "Автосалоны и авторынки",
    coworking: "Коворкинги и аренда офисов",
    other: "Другое",
  };

  const offeringTypeOptions = [
    { value: "product" as OfferingType, label: "Продукт", desc: "Физический или цифровой товар" },
    { value: "service" as OfferingType, label: "Услуга", desc: "Почасовая, разовая или подписка" },
    { value: "hybrid" as OfferingType, label: "Гибрид", desc: "Продукт + услуга (кофейня, клиника)" },
  ];

  const offeringSubTypeOptions: Record<OfferingType, { value: OfferingSubType; label: string }[]> = {
    product: [
      { value: "physical", label: "Физический товар" },
      { value: "digital", label: "Цифровой продукт" },
    ],
    service: [
      { value: "one_time", label: "Разовая услуга" },
      { value: "subscription", label: "Подписка / абонемент" },
      { value: "hourly", label: "Почасовая оплата" },
    ],
    hybrid: [
      { value: "product_plus_service", label: "Товар + сопровождение" },
    ],
  };

  const capacityLimitOptions = [
    { value: "seats", label: "Посадочные места", unit: "мест", hint: "кафе, ресторан, зал" },
    { value: "workplaces", label: "Рабочие места", unit: "мест", hint: "мастера, посты, кресла, курьеры" },
    { value: "floor_area", label: "Торговая площадь", unit: "кв. м", hint: "магазин, шоурум" },
    { value: "production_output", label: "Производственная мощность", unit: "единиц в месяц", hint: "производство" },
    { value: "deals_per_month", label: "Сделки или проекты", unit: "в месяц", hint: "недвижимость, B2B-проекты" },
    { value: "none", label: "Ничем физическим", unit: "", hint: "ограничены только спросом — цифровые продукты" },
  ];
  const priceSegmentOptions = [
    { value: "budget" as PriceSegment, label: "Эконом", desc: "Масс-маркет, низкий ценовой сегмент" },
    { value: "mid" as PriceSegment, label: "Средний", desc: "Средний ценовой сегмент" },
    { value: "premium" as PriceSegment, label: "Премиум", desc: "Премиум и люкс" },
  ];

  const businessTypeOptions = [
    {
      value: "B2C" as BusinessType,
      label: "B2C - Бизнес для потребителей (розница, FMCG, мода)",
    },
    {
      value: "B2B" as BusinessType,
      label: "B2B - Бизнес для бизнеса (производство, корпоративные решения)",
    },
    {
      value: "B2B2C" as BusinessType,
      label: "B2B2C - Через бизнес потребителям",
    },
    {
      value: "C2C" as BusinessType,
      label: "C2C - Потребитель-потребителю (платформы, маркетплейсы)",
    },
    {
      value: "D2C" as BusinessType,
      label: "D2C - Прямые продажи потребителям (бренды напрямую)",
    },
  ];

  const productTypeOptions: { value: ProductType; label: string; category: string }[] = [
    // HoReCa
    { value: "horeca",              label: "HoReCa (кафе, рестораны, бары, отели)", category: "HoReCa и питание" },
    { value: "tourism_hospitality", label: "Туризм и гостиничный бизнес",           category: "HoReCa и питание" },
    { value: "food_beverage",       label: "Продукты питания и напитки (производство/продажа)", category: "HoReCa и питание" },
    // Ремонт и сервис
    { value: "auto_services",       label: "Автосервис, автомойка, шиномонтаж",      category: "Ремонт и сервис" },
    { value: "electronics_repair",  label: "Ремонт техники (телефоны, ноутбуки, бытовая)", category: "Ремонт и сервис" },
    { value: "home_services",       label: "Дом и быт (клининг, бытовые услуги, курьеры)", category: "Ремонт и сервис" },
    { value: "clothing_repair",     label: "Ателье, ремонт одежды и обуви",          category: "Ремонт и сервис" },
    // Розница и потребительские товары
    { value: "retail_fmcg",         label: "Розница и FMCG (магазины, супермаркеты)", category: "Розница" },
    { value: "fashion_apparel",     label: "Мода и одежда",                           category: "Розница" },
    { value: "electronics",         label: "Магазины электроники и гаджетов",          category: "Розница" },
    { value: "furniture_interior",  label: "Мебель, интерьер и декор",                category: "Розница" },
    { value: "pharmacy_optics",     label: "Аптека, оптика, медицинские товары",       category: "Розница" },
    // Здоровье и красота
    { value: "wellness_fitness",    label: "Фитнес, йога, велнес, спа",               category: "Здоровье и красота" },
    { value: "beauty_personal_care",label: "Салоны красоты, барбершопы, маникюр",     category: "Здоровье и красота" },
    { value: "healthcare",          label: "Медицинские клиники и диагностика",        category: "Здоровье и красота" },
    { value: "pet_services",        label: "Зоомагазины и ветеринария",               category: "Здоровье и красота" },
    { value: "pet_grooming",        label: "Студия груминга (стрижка и уход за питомцами)", category: "Здоровье и красота" },
    // Образование и профессиональные услуги
    { value: "education",           label: "Образование и онлайн-обучение",            category: "Образование и услуги" },
    { value: "childcare",           label: "Детские центры, развивающие клубы, частные сады", category: "Образование и услуги" },
    { value: "consulting",          label: "Консалтинг (персональные услуги)",         category: "Образование и услуги" },
    { value: "professional_services",label: "Агентства и аутсорсинг (маркетинг, HR, бухгалтерия)", category: "Образование и услуги" },
    { value: "legal_services",      label: "Юридические услуги",                      category: "Образование и услуги" },
    { value: "event_services",      label: "Организация мероприятий и ивент-агентства", category: "Образование и услуги" },
    { value: "photography_studio",  label: "Фотостудии и видеопродакшн",              category: "Образование и услуги" },
    { value: "coworking",           label: "Коворкинги и аренда офисов",              category: "Образование и услуги" },
    // Недвижимость и строительство
    { value: "real_estate",         label: "Недвижимость (агентства, PropTech)",       category: "Недвижимость и строительство" },
    { value: "construction",        label: "Строительство и ремонт помещений",         category: "Недвижимость и строительство" },
    { value: "car_dealership",      label: "Автосалоны и авторынки",                  category: "Недвижимость и строительство" },
    // Цифровые продукты и SaaS
    { value: "digital_apps",        label: "Мобильные и веб-приложения (B2C)",         category: "Цифровые продукты" },
    { value: "saas_b2b",            label: "B2B SaaS / Онлайн-сервисы для бизнеса",    category: "Цифровые продукты" },
    { value: "saas_b2c",            label: "B2C SaaS / Онлайн-сервисы для частных лиц", category: "Цифровые продукты" },
    { value: "cloud_platform",      label: "Облачная платформа / инфраструктура",      category: "Цифровые продукты" },
    { value: "marketplace",         label: "Маркетплейс / Агрегатор",                 category: "Цифровые продукты" },
    { value: "p2p_platform",        label: "P2P платформа",                           category: "Цифровые продукты" },
    { value: "entertainment_media", label: "Развлечения, медиа, стриминг (онлайн)",    category: "Цифровые продукты" },
    // B2B и промышленность
    { value: "manufacturing",       label: "Производство",                            category: "B2B и промышленность" },
    { value: "wholesale_trade",     label: "Оптовая торговля",                        category: "B2B и промышленность" },
    { value: "corporate_solutions", label: "Корпоративные решения",                   category: "B2B и промышленность" },
    { value: "business_tech",       label: "Технологии для бизнеса",                  category: "B2B и промышленность" },
    { value: "industrial_equipment",label: "Промышленное оборудование",               category: "B2B и промышленность" },
    { value: "logistics",           label: "Логистика и доставка",                    category: "B2B и промышленность" },
    { value: "transport_mobility",  label: "Транспорт: такси, каршеринг, мобильность", category: "B2B и промышленность" },
    { value: "energy",              label: "Энергетика",                              category: "B2B и промышленность" },
    { value: "agriculture",         label: "Сельское хозяйство",                      category: "B2B и промышленность" },
    // Финансы
    { value: "financial_services",  label: "Финансовые услуги и страхование",          category: "Финансы" },
    // Общее
    { value: "other",               label: "Другое",                                  category: "Другое" },
  ];

  // Grouped structure for the multi-select panel
  // [17.10 · владелец: тестерам — только цифровая версия] в бете выбор — только цифровые типы (тот же список, по которому сервис
  // идёт цифровым путём); снять ограничение после беты — DIGITAL_ONLY_BETA = false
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
    { value: "local" as Localization, label: "Местный рынок" },
    { value: "global" as Localization, label: "Глобальный рынок" },
  ];

  // [16.12 · владелец «да А» — режим профессионала, шаг 1] для кого исследование (план 19.11: замерить долю профессионалов)
  const requesterRoleOptions: { value: Exclude<RequesterRole, "">; label: string }[] = [
    { value: "self", label: "Для своего бизнеса" },
    { value: "client", label: "Для клиента (я маркетолог, консультант или экономист)" },
    { value: "investor", label: "Для инвестора или банка" },
    { value: "study", label: "Для учёбы" },
  ];

  const researchGoalOptions = [
    { value: "market_entry" as ResearchGoal, label: "Выход на рынок" },
    {
      value: "product_testing" as ResearchGoal,
      label: "Тестирование продукта",
    },
    {
      value: "competitive_analysis" as ResearchGoal,
      label: "Конкурентный анализ",
    },
    {
      value: "target_audience" as ResearchGoal,
      label: "Анализ целевой аудитории",
    },
    {
      value: "pricing_research" as ResearchGoal,
      label: "Ценовое исследование",
    },
    { value: "brand_awareness" as ResearchGoal, label: "Узнаваемость бренда" },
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
  const BRIEF_LABELS: Record<string, string> = { product_name: "название", product_description: "что продаёт", country: "страна", region: "город", business_type: "тип бизнеса", product_type: "отрасль", localization: "рынок", research_goals: "цели", offering_type: "тип предложения", offering_sub_type: "как продаёте", price_segment: "ценовой сегмент", capacity_limit: "пропускная способность", capacity_value: "мощность (число)", purchase_frequency_per_month: "частота покупки", planned_customers_value: "число клиентов", planned_customers_period: "период клиентов", planned_avg_check: "средний чек", target_audience_description: "целевая аудитория", competitors: "конкуренты" };
  const BRIEF_REQUIRED = ["product_name", "product_description", "business_type", "product_type", "localization", "country", "offering_type", "research_goals"];
  const briefOptions = () => {
    const pick = (arr: { value: string; label: string }[]) => arr.map(({ value, label }) => ({ value, label }));
    return {
      product_type: pick(productTypeOptions), business_type: pick(businessTypeOptions), localization: pick(localizationOptions),
      offering_type: pick(offeringTypeOptions), offering_sub_type: pick(Object.values(offeringSubTypeOptions).flat()),
      price_segment: pick(priceSegmentOptions), capacity_limit: pick(capacityLimitOptions),
      planned_customers_period: [{ value: "day", label: "в день" }, { value: "month", label: "в месяц" }, { value: "year", label: "в год" }], research_goals: pick(researchGoalOptions),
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
        setBriefResult({ ok: false, filled: [], missing: [], note: data?.detail?.error_ru || `Ошибка разбора брифа: HTTP ${resp.status}` });
        return;
      }
      if (!data.looks_like_brief) {
        setBriefResult({ ok: false, filled: [], missing: [], note: "Текст не похож на бриф бизнеса — поля формы не изменены." });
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
        note: Array.isArray(data.disagreed) && data.disagreed.length ? "Часть ответов брифа неоднозначна — эти поля оставлены пустыми." : "",
      });
    } catch {
      setBriefResult({ ok: false, filled: [], missing: [], note: "Разбор брифа сейчас недоступен — заполните поля вручную." });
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
    if (!formData.productName.trim()) missing.push({ key: "productName", label: "Название продукта или услуги" });
    if (!formData.productDescription.trim()) missing.push({ key: "productDescription", label: "Описание" });
    if (!formData.country) missing.push({ key: "country", label: "Страна" });
    if (formData.businessTypes.length === 0) missing.push({ key: "businessTypes", label: "Тип бизнеса" });
    if (formData.productTypes.length === 0) missing.push({ key: "productTypes", label: "Тип продукта или услуги" });
    if (!formData.localization) missing.push({ key: "localization", label: "Локализация рынка" });
    if (!formData.requesterRole) missing.push({ key: "requesterRole", label: "Для кого исследование" });
    if (formData.researchGoals.length === 0) missing.push({ key: "researchGoals", label: "Цели исследования" });
    // Offering type + sub-type are REQUIRED — they carry the price-unit signal (subscription / one-off /
    // hourly) that routes pricing acquisition (and the planmaster financial model) from real user input,
    // not inference. Sub-type is required whenever a type is chosen (all types expose sub-types).
    if (!formData.offeringType) missing.push({ key: "offeringType", label: "Тип предложения" });
    if (formData.offeringType && !formData.offeringSubType)
      missing.push({ key: "offeringSubType", label: "Уточнение типа предложения" });
    // Scale of the customer's own plan — REQUIRED. It is the N in the bottom-up SOM
    // (measured ARPU x N). Without it the service falls back to a service-side constant,
    // and the reachable-share figure stops being the customer's own.
    if (!formData.capacityLimit)
      missing.push({ key: "capacityLimit", label: "Выберите, чем ограничена пропускная способность" });
    if (formData.capacityLimit && formData.capacityLimit !== "none"
        && !/^[1-9][0-9]{0,7}$/.test(formData.capacityValue.trim()))
      missing.push({ key: "capacityValue", label: "Укажите число — без него потенциал не посчитать" });
    // [17.10 · владелец, вариант А2] «клиентов в день» — необязательное: пустое поле — SOM «не измерен», сервис число не угадывает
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
      // Report language — this is the RU page → Russian report
      report_language: "ru",
      // Offering & pricing (optional — omit if not set)
      ...(formData.offeringType ? { offering_type: formData.offeringType } : {}),
      ...(formData.offeringSubType ? { offering_sub_type: formData.offeringSubType } : {}),
      ...(formData.priceSegment ? { price_segment: formData.priceSegment } : {}),
      ...(formData.capacityLimit ? { capacity_limit: formData.capacityLimit } : {}),
      ...(formData.capacityLimit !== "none" && /^[1-9][0-9]{0,7}$/.test(formData.capacityValue.trim())
        ? { capacity_value: parseInt(formData.capacityValue.trim(), 10) }
        : {}),
      // [17.10 · владелец] у цифровых продуктов поле частоты скрыто (подписка — цены уже месячные) — и не отправляется
      ...(!isDigitalForm && /^[1-9][0-9]{0,7}$/.test(formData.purchaseFrequency.trim())
        ? { purchase_frequency_per_month: parseInt(formData.purchaseFrequency.trim(), 10) }
        : {}),
      // [13.10 · владелец] дневной масштаб: клиентов за рабочий день в первый год; в год сервис пересчитывает сам
      // [29.10 · владелец «3. да»] цифровой продукт — сразу платящих клиентов за первый год (без «× рабочие дни»)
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
        `Заполните обязательные поля: ${missingFields.map((f) => f.label).join(", ")}.`,
      );
      productNameInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!privacyAccepted) {
      setError("Пожалуйста, подтвердите согласие с условиями использования сервиса.");
      return;
    }
    setError(null);
    setValidationErrors([]);
    setValidationWarnings([]);
    // [06.11 · владелец] до запуска — проверка готовности, полей и разбор объекта исследования; таймер исследования
    // стартует только после подтверждения в окне (15 минут считаются с запуска)
    // [07.11 · владелец] старт — только с подтверждённым объектом (или после сбоя разбора, пометка window_failed)
    if (!objectConfirmed && !objectFailed) {
      setError("Отметьте «Я указал всё, что знаю о своём бизнесе» и подтвердите объект исследования.");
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
      // [28.11] перед запуском — мимо кэша сервиса: состояние могло измениться, пока заполнялась форма
      const healthResponse = await fetch(`${healthApiBaseUrl}/api/v1/agents/health?fresh=1`);

      if (!healthResponse.ok) {
        throw new Error(`Проверка здоровья системы не удалась: HTTP ${healthResponse.status}`);
      }

      const healthData = await healthResponse.json();
      console.log("[HEALTH CHECK] Ответ:", healthData);

      if (!healthData.all_ready && healthData.warming_up) {
        // [25.10 · «Г»] агент поиска просыпается — не «сломано»; полоса статуса перепроверяет каждые 5 с
        setHealthStatus(healthData);
        setError(WARMING_UP_MESSAGE);
        setIsSubmitting(false);
        setIsInterpreting(false);
        return;
      }

      if (!healthData.all_ready) {
        // [28.11] причины — из readiness простыми словами; старый сервис без readiness — прежний список компонентов
        const reasons: string[] = (healthData.readiness?.blocking || []).map((b: { ru: string }) => b.ru);
        const failedComponents = reasons.length > 0
          ? reasons.join('\n')
          : (healthData.agents || [])
              .filter((agent: any) => !agent.ready && !agent.optional)
              .map((agent: any) => `${agent.name}: ${agent.error || 'offline'}`)
              .join('\n');
        setHealthStatus(healthData);

        setError(
          `Сейчас запустить исследование нельзя.\n\n` +
          `Не работает:\n${failedComponents}\n\n` +
          `Заполненные поля останутся на месте — форма откроется, как только всё заработает.`
        );
        setIsSubmitting(false);
        setIsInterpreting(false);
        console.error("[HEALTH CHECK] Система не готова:", failedComponents);
        return;
      }

      console.log("[HEALTH CHECK] ✓ Все критические компоненты готовы!");

    } catch (healthError) {
      console.error("[HEALTH CHECK] Ошибка:", healthError);
      setError(
        `❌ Не удалось проверить готовность системы: ${healthError instanceof Error ? healthError.message : String(healthError)}\n\n` +
        `Убедитесь что Market Research Service запущен на порту 8005.`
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

  // [06.11] подтверждение объекта: выбранный вариант или свой (≤ 150 знаков, разбирается той же моделью, второго окна нет)
  const confirmResearchObject = async () => {
    if (!objectChoice) return;
    if (objectChoice.creator && !objectChoice.owner) {
      setObjectChoice({ ...objectChoice, error: "Выберите, кто ведёт канал." });
      return;
    }
    const custom = objectChoice.custom.trim();
    let chosen: ResearchObjectOption | null = null;
    if (objectChoice.selected === -1) {
      if (!custom) {
        setObjectChoice({ ...objectChoice, error: "Опишите свой вариант или выберите вариант выше." });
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
              ? (interp.errors?.[0]?.message || "Свой вариант не прошёл проверку.")
              : "Не удалось разобрать свой вариант — попробуйте ещё раз или выберите вариант выше.",
          });
          return;
        }
      } catch {
        setObjectChoice({ ...objectChoice, busy: false,
          error: "Не удалось разобрать свой вариант — попробуйте ещё раз или выберите вариант выше." });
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
    setResearchStartTime(Date.now()); // Запуск таймера
    setResearchDuration(null); // Сброс предыдущей длительности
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
          `Ошибка запуска исследования (${response.status}). ` +
            `Проверьте, что бэкенд сервис запущен на ${apiBaseUrl}. ` +
            `Ошибка: ${errorText.substring(0, 200)}`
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
          `Не удалось подключиться к бэкенд сервису. ` +
            `Убедитесь, что сервис маркетингового исследования запущен на ${
              process.env.NEXT_PUBLIC_SOLUTIONS_API_URL ||
              "http://localhost:8002"
            }. ` +
            `Ошибка: ${err.message || "Соединение отклонено"}`
        );
      } else {
        setError(err.message || "Ошибка при запуске исследования");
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
          "Исследование выполняется слишком долго. Выполните синхронизацию статуса или запустите заново."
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
              setError("Временные ошибки сети/API. Попробуйте обновить статус или перезапустить исследование.");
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
            setError(`Не удается получить статус исследования (HTTP ${response.status}).`);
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
            `Исследование не удалось выполнить: ${
              status.error || status.current_stage || "Неизвестная ошибка"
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
              `Не удается получить статус исследования. Проверьте сервис на ${apiBaseUrl}.`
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
              `Не удается получить статус исследования. Ошибка: ${
                err.message || "Неизвестная ошибка"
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
            `Не удалось получить отчет. Статус: ${enhancedResponse.status}. Проверьте, что бэкенд сервис запущен на ${apiBaseUrl}`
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
          `Ошибка сервера при получении отчета (${enhancedResponse.status}). ` +
            `Проверьте, что бэкенд сервис маркетингового исследования запущен на ${apiBaseUrl}. ` +
            `Ошибка: ${errorText.substring(0, 200)}`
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
          `Не удалось подключиться к бэкенд сервису на ${apiBaseUrl}. ` +
            `Убедитесь, что сервис маркетингового исследования запущен. ` +
            `Ошибка: ${err.message || "Соединение отклонено"}`
        );
      } else {
        setError(
          `Ошибка при получении отчета: ${err.message || "Неизвестная ошибка"}`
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
      // [09.11 · бета-тестер 2, прод res_8b35e517416a: 3 × 403 missing_snapshot] запись исследования в сервисе живёт 4 ч и
      // теряется, когда сервер засыпает → документ берём из Monitoring: туда сервис отправляет тот же DOCX по завершении,
      // он хранится в базе (личный кабинет качает оттуда же — ResearchHistory)
      if (!response.ok && format === "docx") {
        try {
          const saved = await monitoringFetch(
            `/api/monitoring/my-reports/${encodeURIComponent(researchId)}/artifact`
          );
          if (saved.ok) response = saved;
        } catch {
          /* остаётся ответ сервиса — ниже честная ошибка */
        }
      }

      if (!response.ok) {
        // PDF may be unavailable server-side (no LibreOffice on the dyno) → honest message, DOCX still works.
        if (format === "pdf" && (response.status === 500 || response.status === 501)) {
          throw new Error(
            "PDF временно недоступен на сервере. Скачайте DOCX — он всегда доступен."
          );
        }
        throw new Error(`Ошибка загрузки ${format.toUpperCase()} файла`);
      }

      const blob = await response.blob();
      // Derive the extension from what the server ACTUALLY returned, never force `.${format}` — the
      // backend may fall back to DOCX; forcing `.pdf` on DOCX bytes produced a corrupt "PDF" that no
      // viewer opens (prod res_7fe9b8710f23). Prefer Content-Disposition filename, else map MIME → ext.
      const disposition = response.headers.get("Content-Disposition") || "";
      const ctype = (response.headers.get("Content-Type") || "").toLowerCase();
      let filename = `market-research-${researchId}.${format}`;
      const m = /filename\*?=(?:UTF-8''|")?([^";]+)/i.exec(disposition);
      if (m && m[1]) {
        filename = decodeURIComponent(m[1].trim().replace(/"/g, ""));
      } else {
        const ext = ctype.includes("pdf")
          ? "pdf"
          : ctype.includes("wordprocessingml") || ctype.includes("msword")
          ? "docx"
          : format;
        filename = `market-research-${researchId}.${ext}`;
      }
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      // [09.11 · владелец] после успешного скачивания — к панели оценки (её не видно ниже результата)
      window.setTimeout(() => gradeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 400);
    } catch (err: any) {
      setError(
        err.message || `Ошибка при скачивании ${format.toUpperCase()} файла`
      );
    } finally {
      setDownloadingFormat(null);
    }
  };

  // Load Google Identity Services once (only when a client id is configured).
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || gisReadyRef.current) return;
    if (document.getElementById("gis-script")) {
      gisReadyRef.current = true;
      return;
    }
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.defer = true;
    s.id = "gis-script";
    s.onload = () => {
      gisReadyRef.current = true;
    };
    document.body.appendChild(s);
  }, []);

  // Upload the report DOCX to the user's Google Drive (browser-side OAuth, no server credentials).
  // Uses the drive.file scope (least privilege — the app can only touch files it creates here).
  const handleAddToGoogleDrive = async () => {
    if ((!enhancedReport && !researchReport) || !researchId) return;
    if (!GOOGLE_CLIENT_ID) {
      setError(
        "Загрузка в Google Диск ещё не настроена (не задан NEXT_PUBLIC_GOOGLE_CLIENT_ID)."
      );
      return;
    }
    const oauth2 = (window as any).google?.accounts?.oauth2;
    if (!oauth2) {
      setError("Сервис Google ещё загружается — повторите попытку через пару секунд.");
      return;
    }
    if (driveState === "uploading") return;
    setError(null);
    setDriveFileUrl(null);

    const tokenClient = oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: "https://www.googleapis.com/auth/drive.file",
      callback: async (resp: any) => {
        if (resp.error || !resp.access_token) {
          setDriveState("error");
          setError("Не удалось авторизоваться в Google.");
          return;
        }
        try {
          setDriveState("uploading");
          const fileResp = await marketResearchFetch(
            `${API_BASE}/api/v1/research/${researchId}/report/docx`,
            { headers: { "Cache-Control": "no-cache" } }
          );
          if (!fileResp.ok) throw new Error("Не удалось получить DOCX для загрузки.");
          const blob = await fileResp.blob();
          const productName =
            enhancedReport?.product_name ||
            formData.productName ||
            "Маркетинговое исследование";
          const metadata = {
            name: `${productName} — маркетинговое исследование.docx`,
            mimeType:
              "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          };
          const form = new FormData();
          form.append(
            "metadata",
            new Blob([JSON.stringify(metadata)], { type: "application/json" })
          );
          form.append("file", blob);
          const up = await fetch(
            "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink",
            {
              method: "POST",
              headers: { Authorization: `Bearer ${resp.access_token}` },
              body: form,
            }
          );
          if (!up.ok) throw new Error("Google Диск отклонил загрузку файла.");
          const data = await up.json();
          setDriveFileUrl(
            data.webViewLink || `https://drive.google.com/file/d/${data.id}/view`
          );
          setDriveState("done");
        } catch (e: any) {
          setDriveState("error");
          setError(e?.message || "Ошибка загрузки в Google Диск.");
        }
      },
    });
    tokenClient.requestAccessToken({ prompt: "" });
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

  // [09.11 · владелец: «никто из тестеров не заполнил панель оценки — её не видно, она ниже результата»] якорь панели оценки:
  // после успешного скачивания экран прокручивается к ней (handleDownload)
  const gradeRef = useRef<HTMLDivElement | null>(null);
  // [09.11 · владелец «да»] отчёт тестера 2 лежал в её личном кабинете (Monitoring), но она туда не заходила → строка со ссылкой;
  // только вошедшему — то же правило, что у шапки сайта (токен в localStorage)
  const [hasSiteLogin, setHasSiteLogin] = useState(false);
  useEffect(() => {
    try {
      setHasSiteLogin(!!localStorage.getItem("token"));
    } catch {
      /* хранилище недоступно (приватный режим) — строки нет */
    }
  }, []);
  // [18.11 · владелец: «если прошло много времени между формированием отчета и попыткой его скачать — показать переход в ЛК»]
  // после ACCOUNT_AFTER_MIN (сервер исследований засыпает) быстрый путь — раздел «Отчёты» кабинета: заметная панель с кнопкой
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
          С готовности отчёта прошло больше {ACCOUNT_AFTER_MIN} минут — быстрее всего открыть его в личном кабинете.
        </div>
        <a href="/ru/account?section=research" className="btn btn-primary btn-sm">Открыть «Отчёты»</a>
      </div>
    ) : (
      <p style={{ textAlign: "center", marginTop: "0.6rem", fontSize: "0.9rem", color: "#475569" }}>
        Отчёт также сохраняется в вашем{" "}
        <a href="/ru/account?section=research" style={{ color: "#1e6078", fontWeight: 600 }}>личном кабинете</a> — его можно открыть и скачать там позже.
      </p>
    )
  ) : null;

  return (
    <div className={styles.container}>
      <Header />
      {objectChoice && (
        // [06.11 · владелец: паттерн п.3–4] окно подтверждения объекта исследования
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
              Мы определили объект исследования как:
            </h2>
            <p style={{ margin: "0 0 16px", color: "#475569", fontSize: "0.9rem" }}>
              По нему мы ищем конкурентов и их цены. Выберите верный вариант или опишите свой.
            </p>
            {objectChoice.note && (
              // [22.11 · Ш4.2 · владелец «вариант А»] примечание сервиса: страна автора вне программы YouTube / запрет рекламы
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
                  {o.does && <><br />Что делает: {o.does}</>}
                  {o.not_included && <><br />Не делает: {o.not_included}</>}
                  {o.unit_of_sale && <><br />Как продаётся: {o.unit_of_sale}</>}
                  {o.compare_with && <><br />С кем сравниваем: {o.compare_with}</>}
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
                <strong>Свой вариант</strong>
                <textarea
                  value={objectChoice.custom}
                  maxLength={CUSTOM_OBJECT_MAX}
                  rows={2}
                  placeholder="Например: ремонт обуви и изготовление ключей"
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
                <legend style={{ fontWeight: 600, fontSize: "0.92rem", padding: "0 4px" }}>Кто ведёт ваш канал?</legend>
                <p style={{ margin: "0 0 6px", color: "#64748b", fontSize: "0.82rem" }}>От ответа зависит, кого считать конкурентами: одиночных авторов или также редакции и студии.</p>
                {([["person", "Я сам(а) — автор канала"], ["organization", "Редакция или студия — команда, несколько ведущих или шоу"]] as const).map(([v, lbl]) => (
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
                Назад
              </button>
              <button type="button" disabled={objectChoice.busy} onClick={confirmResearchObject}
                className={styles.submitButton} style={{ width: "auto" }}>
                {objectChoice.busy ? (<><div className={styles.spinner} />Разбираем ваш вариант…</>)
                  : "Подтвердить объект"}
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
              MarketSense — ИИ-инструмент исследования рынка
            </h1>
            <p className={styles.heroDescription}>
              Живые веб-данные, анализ конкурентов и оценка рынка. MarketSense
              помогает фаундерам и аналитикам собирать актуальные данные,
              валидировать источники, картировать конкурентов, сегментировать
              целевую аудиторию и оценивать объём рынка за минуты, а не недели.
            </p>
          </div>
        </div>

        <BetaRunsPanel locale="ru" refreshKey={`${researchId || ""}:${researchStatus?.status || ""}`} />

        {error && (
          <div className={styles.errorSection}>
            <div className={styles.errorAlert}>
              <FiAlertCircle className={styles.errorIcon} size={24} />
              <div className={styles.errorContent}>
                <h3 className={styles.errorTitle}>Ошибка</h3>
                <p className={styles.errorMessage}>{error}</p>
                <button
                  className={styles.retryButton}
                  onClick={() => setError(null)}
                >
                  Закрыть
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
                  <FiAlertCircle size={20} /> Проверьте данные запроса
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
                <strong style={{ color: "#8a6d1f" }}>Предупреждения (можно продолжить):</strong>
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
                      Проверка состояния системы…
                    </span>
                    {healthSlow && (
                      <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
                        Сервис запускается после простоя — обычно до минуты.
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    <FiAlertCircle color="#b42318" />
                    <span style={{ fontWeight: 600, fontSize: "0.9rem", color: "#b42318" }}>
                      Не удалось получить статус системы
                    </span>
                    <button
                      type="button"
                      className={styles.healthRefreshButton}
                      onClick={() => fetchHealthStatus(true)}
                      disabled={isRefreshingHealth}
                      title="Повторить проверку"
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
                title="Показать/скрыть детали компонентов"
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
                    {healthStatus.all_ready ? "Система готова к работе" : healthWarmingUp ? "Сервис запускается…" : "Система не готова"}
                  </span>
                  <span style={{ fontSize: "0.8rem", color: "#6c757d" }}>{readyCount}/{agents.length}</span>
                  <span style={{ flex: 1 }} />
                  <button
                    type="button"
                    className={styles.healthRefreshButton}
                    onClick={(e) => { e.stopPropagation(); fetchHealthStatus(true); }}
                    disabled={isRefreshingHealth}
                    title="Обновить статусы сервисов"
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
                            {agent.optional && <span style={{ color: "#856404", fontSize: "0.72rem", marginLeft: "0.25rem" }}>(опц.)</span>}
                          </div>
                          <div style={{ fontSize: "0.78rem", color: agent.ready ? "#28a745" : soft ? "#856404" : "#dc3545" }}>{starting ? "запускается" : agent.status}</div>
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

        {/* [28.11] Форма заблокирована, пока система не готова — здесь причина простыми словами */}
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
                    {PLANNED_MAINTENANCE ? "Технические работы: переносим серверы" : "Сервис исследований не отвечает"}
                  </strong>
                  <p style={{ margin: '0.25rem 0 0', color: '#856404', fontSize: '0.9rem' }}>
                    {PLANNED_MAINTENANCE
                      ? "Исследование рынка временно недоступно. Ожидаем, что оно заработает 1–2 декабря — форма откроется сама. Вопросы: info@upgrowplan.com"
                      : "Форма откроется, как только он ответит — страница проверяет это сама. Можно зайти чуть позже."}
                  </p>
                </div>
              ) : healthWarmingUp ? (
                <div>
                  <strong style={{ color: '#856404', fontSize: '0.95rem' }}>Сервис запускается после простоя</strong>
                  <p style={{ margin: '0.25rem 0 0', color: '#856404', fontSize: '0.9rem' }}>
                    {readinessWarming.length > 0 ? `Сейчас: ${readinessWarming.join("; ")}. ` : ""}
                    Обычно это занимает до минуты. Форма откроется сама — ничего нажимать не нужно.
                  </p>
                </div>
              ) : (
                <div>
                  <strong style={{ color: '#856404', fontSize: '0.95rem' }}>Сейчас запустить исследование нельзя</strong>
                  <p style={{ margin: '0.25rem 0 0', color: '#856404', fontSize: '0.9rem' }}>
                    {readinessBlocking.length > 0
                      ? `Не работает: ${readinessBlocking.join("; ")}. `
                      : "Некоторые обязательные части системы недоступны. "}
                    Форма откроется, как только всё заработает — страница проверяет это сама.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* [28.11] Предупреждения при готовой системе (не блокируют) */}
        {!isLoadingHealth && !formLocked && !isSubmitting && readinessNotes.length > 0 && (
          <div style={{ maxWidth: '900px', margin: '0 auto 1rem', color: '#6b7280', fontSize: '0.85rem' }}>
            Обратите внимание: {readinessNotes.join("; ")}.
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
                { label: "Объём рынка — TAM / SAM / достижимый объём рынка", agent: "MarketSizingAgent" },
                { label: "Конкурентный анализ", agent: "CompetitorAnalysisAgent" },
                { label: "Ценовой анализ конкурентов", agent: "CompetitorAnalysisAgent" },
                { label: "Целевая аудитория и сегменты", agent: "TargetAudienceAgent" },
                { label: "Тренды и драйверы рынка", agent: "TrendsAnalysisAgent" },
                { label: "Потребительские инсайты", agent: "ConsumerInsightsAgent" },
                { label: "Стратегические рекомендации", agent: "ValidationAgent" },
              ];
              const location = [formData.region, formData.country].filter(Boolean).join(", ");
              const goals = formData.researchGoals
                .map((g) => researchGoalOptions.find((o) => o.value === g)?.label || g)
                .join(" · ");
              const industry = productTypeToIndustry[formData.productTypes[0]] ?? formData.productTypes[0];
              const summaryRows: [string, string][] = [
                ["Продукт", formData.productName],
                ["Локация", location || "—"],
                ["Тип бизнеса", formData.businessTypes.join(", ")],
                ["Отрасль", industry],
                ["Цели", goals],
                ...(formData.requesterRole
                  ? [["Для кого", requesterRoleOptions.find((o) => o.value === formData.requesterRole)?.label || formData.requesterRole] as [string, string]]
                  : []),
              ];
              if (formData.priceSegment) {
                summaryRows.push(["Сегмент", priceSegmentOptions.find((o) => o.value === formData.priceSegment)?.label || formData.priceSegment]);
              }
              if (formData.capacityLimit) {
                const _cap = capacityLimitOptions.find((o) => o.value === formData.capacityLimit);
                summaryRows.push(["Мощность", formData.capacityLimit === "none"
                  ? (_cap?.label || formData.capacityLimit)
                  : `${formData.capacityValue} ${_cap?.unit || ""}`.trim()]);
              }
              if (formData.purchaseFrequency && !isDigitalForm) {
                summaryRows.push(["Частота покупки", `${formData.purchaseFrequency} раз в месяц`]);
              }
              if (formData.plannedCustomersFirstYear) {
                summaryRows.push(["Клиентов", `${formData.plannedCustomersFirstYear} ${({ day: "в день", month: "в месяц", year: "за год" } as Record<string, string>)[formData.plannedCustomersPeriod || (isDigitalForm ? "year" : "day")]}`]);
              }
              if (formData.plannedAvgCheck) {
                summaryRows.push(["Ваш средний чек", checkCurrency ? `${checkCurrency.symbol}${formData.plannedAvgCheck} (${checkCurrency.code})` : `${formData.plannedAvgCheck} (валюта отчёта)`]);
              }
              return (
                <div>
                  <h2 style={{ marginBottom: "0.35rem" }}>Исследуем ваш рынок</h2>
                  <p className={styles.formDescription} style={{ marginBottom: "1.1rem" }}>
                    Это занимает ~10–15 минут — 6 агентов собирают данные из реальных источников.
                    Вкладку можно оставить открытой; прогресс и логи — ниже.
                  </p>

                  {/* Сводка запроса — подтверждение «что исследуем» */}
                  <div style={{ border: "1px solid #e3e8ef", background: "#f8fafc", borderRadius: 12, padding: "0.9rem 1.1rem", marginBottom: "1rem" }}>
                    <div style={{ fontWeight: 600, fontSize: "0.95rem", marginBottom: "0.6rem", color: "#0b1a21" }}>Что исследуем</div>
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
                    <div style={{ fontWeight: 600, fontSize: "0.95rem", marginBottom: "0.6rem", color: "#0b1a21" }}>Что будет в отчёте</div>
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
                    <div style={{ fontWeight: 600, fontSize: "0.95rem", marginBottom: "0.5rem", color: "#0b1a21" }}>Пока идёт анализ</div>
                    <ul style={{ margin: 0, paddingLeft: "1.1rem", color: "#334155", fontSize: "0.86rem", display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                      <li>Данные из реальных источников — Google Places, Statista, отраслевые отчёты. Мы не выдумываем цифры.</li>
                      <li>Каждая метрика привязана к источнику; модельные оценки честно помечаются как индикативные.</li>
                      <li>Результат универсален: рынок, конкуренты, аудитория, тренды, инсайты, цены и стратегия.</li>
                    </ul>
                    <div style={{ marginTop: "0.55rem", fontSize: "0.8rem", color: "#64748b" }}>
                      Можно остановить в любой момент — сессия сохраняется до 1 часа.
                    </div>
                  </div>
                </div>
              );
            })() : (
              <>
                <h2>Данные для исследования</h2>
                <p className={styles.formDescription}>
                  Внесите информацию о вашей идее или проекте. Чем больше информации
                  вы предоставите, тем точнее и актуальнее будет исследование рынка.
                  Поля, отмеченные звездочкой (*), обязательны для заполнения.
                </p>
              </>
            )}
            <form onSubmit={handleSubmit} className={styles.form}>
              {/* [28.11] пока система не готова, браузер блокирует все поля и кнопки формы разом */}
              <fieldset disabled={formLocked} aria-disabled={formLocked}
                style={{ border: 0, padding: 0, margin: 0, minWidth: 0, opacity: formLocked ? 0.55 : 1 }}>
              {/* Поля формы скрываются во время исследования — показываются снова при паузе */}
              {(!isSubmitting || isResearchPaused) && (<>
              {/* [16.12 · владелец] для кого исследование — первым; при профессиональном подходе — бриф клиента (скачать / загрузить) */}
              <div className={styles.section}>
                <h3>Для кого это исследование? *</h3>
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
                <span style={{ color: "#64748b", fontSize: "0.85rem" }}>Для работы с клиентом откроется бриф: шаблон для встречи и загрузка ответов в форму.</span>
                {submitAttempted && !formData.requesterRole && (
                  <span style={fieldErrorTextStyle}> Выберите вариант</span>
                )}
                {isProRole && (
                  <div style={{ marginTop: "0.9rem", padding: "0.9rem 1rem", border: "1px solid #cbd5e1", borderRadius: "8px", background: "#f8fafc" }}>
                    <strong>Бриф клиента</strong>
                    <p style={{ margin: "0.35rem 0 0.6rem", fontSize: "0.9rem", color: "#475569" }}>Скачайте шаблон, заполните его вместе с клиентом и загрузите — ответы перенесутся в поля формы ниже. Проверьте их перед запуском. Файл не сохраняется.</p>
                    <div className={styles.buttonGroup}>
                      <a className={styles.button} href="/briefs/market-research-brief-ru.docx" download style={{ textDecoration: "none" }}>
                        <FiDownload style={{ marginRight: "0.5rem" }} />Скачать шаблон брифа (Word)
                      </a>
                      <label className={styles.button} style={{ cursor: briefBusy ? "wait" : "pointer" }}>
                        <FiUpload style={{ marginRight: "0.5rem" }} />{briefBusy ? "Разбираем бриф…" : "Загрузить бриф (.docx, .txt)"}
                        <input type="file" accept=".docx,.txt,.md" hidden disabled={briefBusy}
                          onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void applyBrief(file); }} />
                      </label>
                    </div>
                    <div style={{ marginTop: "0.5rem", fontSize: "0.85rem", color: "#64748b" }}>Бриф не обязателен — можно заполнить поля ниже вручную.</div>
                    <button type="button" onClick={() => setBriefPasteOpen((v) => !v)}
                      style={{ marginTop: "0.5rem", background: "none", border: 0, padding: 0, color: "#0785f6", cursor: "pointer",
                        fontSize: "0.9rem", textDecoration: "underline" }}>
                      {briefPasteOpen ? "Скрыть поле для текста" : "Свой бриф в другом формате? Вставьте текст"}
                    </button>
                    {briefPasteOpen && (
                      <div style={{ marginTop: "0.5rem" }}>
                        <textarea className={styles.textarea} rows={5} value={briefText} onChange={(e) => setBriefText(e.target.value)}
                          placeholder="Вставьте текст брифа, заметки со встречи или письмо клиента"
                          style={{ width: "100%", boxSizing: "border-box" }} />
                        <div style={{ marginTop: "0.4rem" }}>
                          <button type="button" className={styles.button} disabled={briefBusy || briefText.trim().length < 40}
                            onClick={() => void applyBrief(null)}>
                            {briefBusy ? "Разбираем бриф…" : "Заполнить форму из текста"}
                          </button>
                        </div>
                      </div>
                    )}
                    {briefResult && (
                      <div style={{ marginTop: "0.6rem", fontSize: "0.9rem", color: briefResult.ok ? "#166534" : "#b45309" }}>
                        {briefResult.ok && briefResult.filled.length > 0 && (<div>Из брифа заполнено: {briefResult.filled.join(", ")}.</div>)}
                        {briefResult.ok && briefResult.missing.length > 0 && (
                          <div style={{ color: "#b45309" }}>Не нашлось в брифе (заполните вручную): {briefResult.missing.join(", ")}.</div>)}
                        {briefResult.note && <div>{briefResult.note}</div>}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className={styles.section}>
                <h3>Базовая информация</h3>
                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Название продукта или услуги *
                  </label>
                  <input
                    ref={productNameInputRef}
                    type="text"
                    name="productName"
                    value={formData.productName}
                    onChange={handleInputChange}
                    className={styles.input}
                    placeholder="Например: Специализированная кофейня"
                    style={requiredFieldStyle(!formData.productName.trim())}
                  />
                  {submitAttempted && !formData.productName.trim() && (
                    <span style={fieldErrorTextStyle}>Обязательное поле</span>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Описание *</label>
                  <textarea
                    name="productDescription"
                    value={formData.productDescription}
                    onChange={handleInputChange}
                    className={styles.textarea}
                    placeholder="Дайте описание продукта или услуги так, как видите его вы ..."
                    rows={4}
                    style={requiredFieldStyle(!formData.productDescription.trim())}
                  />
                  {submitAttempted && !formData.productDescription.trim() && (
                    <span style={fieldErrorTextStyle}>Обязательное поле</span>
                  )}
                </div>

                <div className={styles.formGroupRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Страна *</label>
                    <select
                      name="country"
                      value={formData.country}
                      onChange={handleInputChange}
                      className={styles.input}
                      style={requiredFieldStyle(!formData.country)}
                    >
                      <option value="">— Выберите страну —</option>
                      {COUNTRIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    {submitAttempted && !formData.country && (
                      <span style={fieldErrorTextStyle}>Обязательное поле</span>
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
                        ⚠️ Для этого рынка публичных данных может быть меньше — отчёт возможно будет иметь низкую достоверность.
                      </p>
                    )}
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.label}>Регион (опционально)</label>
                    <input
                      type="text"
                      name="region"
                      value={formData.region}
                      onChange={handleInputChange}
                      className={styles.input}
                      placeholder="Например: Калининград"
                    />
                  </div>
                </div>
              </div>

              <div className={styles.section}>
                <h3>Тип бизнеса * (можно выбрать несколько)</h3>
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
                  <span style={fieldErrorTextStyle}>Выберите хотя бы один вариант</span>
                )}
              </div>

              <div className={styles.section}>
                <h3>Тип продукта или услуги * (можно выбрать несколько)</h3>
                {BETA_DIGITAL_HINT && (
                  <p className={styles.formDescription} style={{ marginBottom: "0.75rem" }}>
                    Бета-версия: сейчас лучше выбрать исследования цифровых продуктов (SaaS, приложения, платформы).
                    Остальные отрасли — в следующем релизе.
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
                              aria-label={`Убрать ${opt?.label}`}
                            >
                              ×
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  )}
                  {/* [03.11 · В6] честное предупреждение о непроверенном типе — до запуска */}
                  {typeStatusNotes.length > 0 && (
                    <div style={{ margin: "0.5rem 0", fontSize: "0.85rem", color: "#92400e", background: "#fffbeb",
                                  border: "1px solid #fcd34d", borderRadius: "8px", padding: "0.5rem 0.75rem" }}>
                      {typeStatusNotes.map(({ t, s }) => (
                        <div key={t}>
                          Бета-версия: тип «{productTypeOptions.find((o) => o.value === t)?.label ?? t}» {s.text_ru}.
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
                  <span style={fieldErrorTextStyle}>Выберите хотя бы один вариант</span>
                )}
              </div>

              <div className={styles.section}>
                <h3>Локализация рынка *</h3>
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
                  <span style={fieldErrorTextStyle}>Выберите вариант</span>
                )}
              </div>

              <div className={styles.section}>
                <h3>Цели исследования * (можно выбрать несколько)</h3>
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
                  <span style={fieldErrorTextStyle}>Выберите хотя бы один вариант</span>
                )}
              </div>

              {/* === ТИП ПРЕДЛОЖЕНИЯ === */}
              <div className={styles.section}>
                <h3>Тип предложения *</h3>
                <p className={styles.formDescription} style={{ marginBottom: "0.75rem" }}>
                  Определяет модель ценообразования (подписка / разовая / почасовая) — влияет на анализ цен конкурентов и аудиторию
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
                  <span style={fieldErrorTextStyle}>Выберите тип предложения</span>
                )}

                {formData.offeringType && offeringSubTypeOptions[formData.offeringType].length > 0 && (
                  <div style={{ marginTop: "0.75rem" }}>
                    <label className={styles.label} style={{ marginBottom: "0.5rem" }}>Уточните тип *</label>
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
                      <span style={fieldErrorTextStyle}>Уточните тип предложения</span>
                    )}
                  </div>
                )}
              </div>

              {/* === ЦЕНОВОЙ СЕГМЕНТ === */}
              <div className={styles.section}>
                <h3>Ценовой сегмент (опционально)</h3>
                <p className={styles.formDescription} style={{ marginBottom: "0.75rem" }}>
                  Влияет на анализ конкурентов и целевой аудитории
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
                    <span><strong>Не указывать</strong></span>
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
                <h3>Чем ограничена ваша пропускная способность?</h3>
                <p className={styles.formDescription} style={{ marginBottom: "0.75rem" }}>
                  Мы должны понимать вашу мощность, иначе не сможем посчитать достижимую долю рынка. Это то, что упирается в потолок раньше всего.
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
                  <span style={fieldErrorTextStyle}>Выберите, чем ограничена пропускная способность</span>
                )}
                {formData.capacityLimit && formData.capacityLimit !== "none" && (
                  <div className={styles.formGroup} style={{ marginTop: "0.9rem" }}>
                    <label className={styles.label}>
                      Сколько именно?{" "}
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
                      <span style={fieldErrorTextStyle}>Укажите число — без него потенциал не посчитать</span>
                    )}
                  </div>
                )}
              </div>

              {/* === ЧАСТОТА ПОКУПКИ (опционально; 17.10 · владелец: у цифровых продуктов скрыта) === */}
              {!isDigitalForm && (
              <div className={styles.section}>
                <h3>Как часто покупает типичный клиент</h3>
                <p className={styles.formDescription} style={{ marginBottom: "0.75rem" }}>
                  Сколько раз в месяц: уроков, визитов, часов, заказов. Нужно, чтобы сравнить цену за урок или час с месячными подписками конкурентов. Можно пропустить — тогда сервис возьмёт своё допущение и честно напишет об этом в отчёте.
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
                    placeholder="Например: 8"
                  />
                </div>
              </div>
              )}

              {/* === МАСШТАБ ПЛАНОВ (17.10 · владелец: текст согласован, вариант А2) === */}
              <div className={styles.section}>
                {/* [29.10 · владелец «3. да»; отзыв первого тестера: «клиентов в день» для цифрового продукта непонятно] цифровой
                    продукт — платящих клиентов за первый год; физический — клиентов в рабочий день (как было) */}
                <h3>Сколько клиентов будет у вашего бизнеса — необязательно</h3>
                <p className={styles.formDescription} style={{ marginBottom: "0.75rem" }}>
                  Укажите число и период: в день, в месяц или за год. От этого числа и цен конкурентов считается достижимый объём рынка. Если оставить пустым — сервис оценит его сам и пометит как оценку.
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
                    placeholder="Например: 15"
                  />
                  {/* [07.11] период числа клиентов; по умолчанию: цифровой — за год, остальные — в день */}
                  <select
                    name="plannedCustomersPeriod"
                    value={formData.plannedCustomersPeriod || (isDigitalForm ? "year" : "day")}
                    onChange={(e) => setFormData((prev) => ({ ...prev, plannedCustomersPeriod: e.target.value }))}
                    className={styles.input}
                    style={{ maxWidth: "10rem" }}
                  >
                    <option value="day">в день</option>
                    <option value="month">в месяц</option>
                    <option value="year">за год</option>
                  </select>
                </div>
              </div>

              {/* === СРЕДНИЙ ЧЕК (13.10 · владелец: путь 1) === */}
              <div className={styles.section}>
                <h3>Планируемый средний чек — необязательно</h3>
                <p className={styles.formDescription} style={{ marginBottom: "0.75rem" }}>
                  {/* [08.11 · владелец] валюта — по локации, как у бэкенда: глобальный рынок — доллар США, местный — валюта страны */}
                  {isDigitalForm
                    ? "Сколько в среднем платит один клиент — подписка или покупка."
                    : "Сколько в среднем платит один клиент за визит или заказ."}{" "}
                  Сумма — в валюте отчёта: для глобального рынка — доллары США, для местного — валюта страны.{" "}
                  Если сервис найдёт средний чек на рынке, достижимый объём рынка считается по рынку, а ваш чек
                  показывается для сравнения. Если на рынке чек не найден — достижимый объём рынка будет посчитан по
                  вашему чеку.
                </p>
                <div className={styles.formGroup} style={{ flexDirection: "row", alignItems: "center", gap: "0.5rem" }}>
                  <span style={{ fontWeight: 600, fontSize: "1.1rem", whiteSpace: "nowrap" }}
                        title={checkCurrency ? checkCurrency.code : "Валюта определится после выбора страны и масштаба рынка"}>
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
                    placeholder={isDigitalForm ? "Например: 29" : "Например: 3500"}
                  />
                </div>
              </div>

              <div className={styles.section}>
                <h3>Дополнительная информация</h3>
                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Целевая аудитория (опционально)
                  </label>
                  <textarea
                    name="targetAudience"
                    value={formData.targetAudience}
                    onChange={handleInputChange}
                    className={styles.textarea}
                    placeholder="Опишите, как вы представляете вашу целевую аудиторию..."
                    rows={3}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Известные конкуренты (опционально)
                  </label>
                  <input
                    type="text"
                    name="competitors"
                    value={formData.competitors}
                    onChange={handleInputChange}
                    className={styles.input}
                    placeholder="Например: Starbucks, Местная кофейня"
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
                      Я указал всё, что знаю о своём бизнесе — определить объект исследования
                      {isInterpreting && (<><br /><span style={{ color: "#0785f6" }}>Определяем объект исследования…</span></>)}
                      {objectConfirmed && (<><br /><strong>Объект исследования: {objectConfirmed.label}</strong>
                        {objectConfirmed.unit_of_sale ? ` — ${objectConfirmed.unit_of_sale}` : ""}</>)}
                      {objectFailed && (<><br /><span style={{ color: "#b45309" }}>Объект не удалось определить — исследование пойдёт по полям формы (на обложке будет пометка).</span></>)}
                      {!objectChecked && getMissingRequiredFields().length > 0 && (<><br /><span style={{ color: "#64748b", fontSize: "0.85rem" }}>
                        Сначала заполните обязательные поля: {getMissingRequiredFields().map((f) => f.label).join(", ")}</span></>)}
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
                      Я прочитал и согласен с{" "}
                      <a
                        href="/ru/privacy"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "#0785f6", textDecoration: "underline" }}
                      >
                        условиями использования сервиса
                      </a>
                    </span>
                  </label>
                  {submitAttempted && !privacyAccepted && (
                    <span style={fieldErrorTextStyle}>
                      Необходимо согласие для запуска исследования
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
                    title={!(objectConfirmed || objectFailed) ? "Сначала подтвердите объект исследования" : undefined}
                  >
                    {isSubmitting ? (
                      <>
                        <div className={styles.spinner} />
                        Собираем и анализируем данные ...
                      </>
                    ) : isInterpreting ? (
                      <>
                        <div className={styles.spinner} />
                        Определяем объект исследования…
                      </>
                    ) : isLoadingHealth && !healthStatus ? (
                      <>
                        <div className={styles.spinner} />
                        Проверка готовности…
                      </>
                    ) : healthWarmingUp ? (
                      <>
                        <div className={styles.spinner} />
                        Сервис запускается…
                      </>
                    ) : !healthStatus?.all_ready ? (
                      <>
                        <FiAlertCircle />
                        Система не готова
                      </>
                    ) : (
                      <>
                        <FiBarChart2 />
                        Начать исследование
                      </>
                    )}
                  </button>

                  {isSubmitting && (
                    <button
                      type="button"
                      className={styles.stopButton}
                      onClick={handlePauseResearch}
                    >
                      Остановить
                    </button>
                  )}
                </div>
              ) : (
                <div className={styles.pausedActionsRow}>
                  {/* Сообщение о паузе */}
                  <div className={styles.pauseInfoBanner}>
                    <span style={{ fontSize: "1.15rem" }}>⏸</span>
                    <div>
                      <strong>Исследование приостановлено</strong>
                      <p>
                        Бэкенд продолжает работу — данные не теряются.
                        Сессия сохраняется <strong>до 1 часа</strong>. Нажмите «Продолжить»,
                        чтобы вернуться к результатам, или «Обновить запрос», чтобы
                        изменить параметры и запустить новое исследование.
                      </p>
                    </div>
                  </div>
                  <div className={styles.pausedButtons}>
                    <button
                      type="button"
                      className={styles.resumeButton}
                      onClick={handleResumeResearch}
                    >
                      ▶ Продолжить исследование
                    </button>
                    <button
                      type="button"
                      className={styles.restartButton}
                      onClick={handleRestartResearch}
                    >
                      ✎ Обновить запрос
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
            1: "Сбор данных (5 агентов)",
            2: "Проверка и валидация",
          };
          const WAVE_AGENTS: Record<number, string[]> = {
            1: ["MarketSizingAgent", "CompetitorAnalysisAgent", "TargetAudienceAgent", "TrendsAnalysisAgent", "ConsumerInsightsAgent"],
            2: ["ValidationAgent"],
          };
          const AGENT_DISPLAY: Record<string, string> = {
            "MarketSizingAgent":       "Анализ рынка (TAM, SAM, достижимый объём)",
            "CompetitorAnalysisAgent": "Конкурентный анализ",
            "TargetAudienceAgent":     "Целевая аудитория",
            "TrendsAnalysisAgent":     "Тренды и драйверы",
            "ConsumerInsightsAgent":   "Потребительские инсайты",
            "ValidationAgent":         "Валидация данных",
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
                    {etaMin !== null && etaMin > 0 && ` — ~${etaMin} мин`}
                  </div>
                </div>

                {/* [A3/Ш8] Предварительные находки — показываем на ходу, ДО валидации, всегда с пометкой */}
                {(researchStatus.partial_findings?.competitors?.length ?? 0) > 0 && (
                  <div style={{ padding: "0.75rem 1.25rem 0", fontFamily: T.mono }}>
                    <div style={{
                      fontSize: "0.72rem", color: T.textDim, fontWeight: 700,
                      textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: "0.4rem",
                    }}>
                      Предварительно найдено · проверяется
                      {typeof researchStatus.partial_findings!.elapsed_s === "number" &&
                        ` · за ${Math.round(researchStatus.partial_findings!.elapsed_s!)} с`}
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
                      Сырой список кандидатов до проверки — часть отсеется в итоговом отчёте.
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
                              ── Этап {wave}: {WAVE_LABELS[wave]}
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
                                      ● работает...
                                    </span>
                                  )}
                                  {elapsed != null && elapsed > 0 && (
                                    <span style={{ marginLeft: "auto", color: status === "completed" ? T.green : T.textDim, fontSize: "0.78rem" }}>
                                      {elapsed < 60 ? `${Math.round(elapsed)}с` : `${(elapsed / 60).toFixed(1)}м`}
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
                        [10, "Анализ рынка (TAM, SAM, достижимый объём)"],
                        [30, "Конкурентный анализ"],
                        [50, "Целевая аудитория"],
                        [70, "Тренды и драйверы"],
                        [85, "Потребительские инсайты"],
                        [95, "Валидация данных"],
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
                        ── События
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
          <div className={styles.resultsSection} ref={resultsRef}>
            <div className={styles.resultsCard}>
              <div className={styles.resultsHeader}>
                <h2>Маркетинговый отчет</h2>
                <p className={styles.reportSubtitle}>{buildCompletionSubtitle()}</p>
              </div>
              <div className={styles.resultsBody}>
                <div className={styles.section} style={{ textAlign: "center", padding: "1.5rem 1rem 0.5rem" }}>
                  <p style={{ fontSize: "1.2rem", color: "#1e6078", fontWeight: 600, marginBottom: "1rem" }}>
                    ✅ Ваш маркетинговый отчет успешно сформирован!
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
                        <><FiDownload className={styles.spinIcon} /> Скачиваем отчёт...</>
                      ) : (
                        <><FiFile /> Скачать в DOCX</>
                      )}
                    </button>
                    {SHOW_PDF_DOWNLOAD && (
                    <button
                      className={styles.downloadButton}
                      onClick={() => handleDownload("pdf")}
                      disabled={!!downloadingFormat}
                      style={{ backgroundColor: "#dc2626", ...(downloadingFormat === "pdf" ? { opacity: 0.7, cursor: "wait" } : {}) }}
                    >
                      {downloadingFormat === "pdf" ? (
                        <><FiDownload className={styles.spinIcon} /> Скачиваем отчёт...</>
                      ) : (
                        <><FiDownload /> Скачать в PDF</>
                      )}
                    </button>
                    )}
                    <button
                      className={styles.downloadButton}
                      onClick={handleAddToGoogleDrive}
                      disabled={driveState === "uploading" || !!downloadingFormat}
                      style={{ backgroundColor: "#0F9D58", ...(driveState === "uploading" ? { opacity: 0.7, cursor: "wait" } : {}) }}
                      title={GOOGLE_CLIENT_ID ? "Сохранить отчёт (DOCX) в ваш Google Диск" : "Загрузка в Google Диск не настроена"}
                    >
                      {driveState === "uploading" ? (
                        <><FiRefreshCw className={styles.spinIcon} /> Загружаем...</>
                      ) : driveState === "done" ? (
                        <><FiCheck /> Добавлено в Google Диск</>
                      ) : (
                        <><FaGoogleDrive /> Добавить в Google Диск</>
                      )}
                    </button>
                  </div>
                  {driveState === "done" && driveFileUrl && (
                    <p style={{ textAlign: "center", marginTop: "0.6rem", fontSize: "0.9rem" }}>
                      <a href={driveFileUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#0F9D58", fontWeight: 600 }}>
                        Открыть в Google Диске →
                      </a>
                    </p>
                  )}
                  {accountNote}
                </div>
                <div className={styles.resetSection}>
                  <button
                    className={styles.resetButton}
                    onClick={() =>
                      handleReset({ preserveFormData: true, useSavedFormData: true })
                    }
                  >
                    <FiRefreshCw /> Исследовать еще раз
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        {researchReport && !enhancedReport && (
          <div className={styles.resultsSection} ref={resultsRef}>
            <div className={styles.resultsCard}>
              <div className={styles.resultsHeader}>
                <h2>Маркетинговый отчет</h2>
                <p className={styles.reportSubtitle}>{buildCompletionSubtitle()}</p>
              </div>
              <div className={styles.resultsBody}>
                {/* СООБЩЕНИЕ: ОТЧЕТ ГОТОВ */}
                <div className={styles.section}>
                  <p style={{ fontSize: '1.2rem', textAlign: 'center', padding: '2rem 1rem', color: '#1e6078', fontWeight: 600 }}>
                    ✅ Ваш маркетинговый отчет успешно сформирован!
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
                        <><FiDownload className={styles.spinIcon} /> Скачиваем отчёт...</>
                      ) : (
                        <><FiFile /> Скачать в DOCX</>
                      )}
                    </button>
                    {SHOW_PDF_DOWNLOAD && (
                    <button
                      className={styles.downloadButton}
                      onClick={() => handleDownload("pdf")}
                      disabled={!!downloadingFormat}
                      style={{ backgroundColor: "#dc2626", ...(downloadingFormat === "pdf" ? { opacity: 0.7, cursor: "wait" } : {}) }}
                    >
                      {downloadingFormat === "pdf" ? (
                        <><FiDownload className={styles.spinIcon} /> Скачиваем отчёт...</>
                      ) : (
                        <><FiDownload /> Скачать в PDF</>
                      )}
                    </button>
                    )}
                    <button
                      className={styles.downloadButton}
                      onClick={handleAddToGoogleDrive}
                      disabled={driveState === "uploading" || !!downloadingFormat}
                      style={{ backgroundColor: "#0F9D58", ...(driveState === "uploading" ? { opacity: 0.7, cursor: "wait" } : {}) }}
                      title={GOOGLE_CLIENT_ID ? "Сохранить отчёт (DOCX) в ваш Google Диск" : "Загрузка в Google Диск не настроена"}
                    >
                      {driveState === "uploading" ? (
                        <><FiRefreshCw className={styles.spinIcon} /> Загружаем...</>
                      ) : driveState === "done" ? (
                        <><FiCheck /> Добавлено в Google Диск</>
                      ) : (
                        <><FaGoogleDrive /> Добавить в Google Диск</>
                      )}
                    </button>
                  </div>
                  {driveState === "done" && driveFileUrl && (
                    <p style={{ textAlign: "center", marginTop: "0.6rem", fontSize: "0.9rem" }}>
                      <a href={driveFileUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#0F9D58", fontWeight: 600 }}>
                        Открыть в Google Диске →
                      </a>
                    </p>
                  )}
                  {accountNote}
                </div>
                <div className={styles.resetSection}>
                  <button
                    className={styles.resetButton}
                    onClick={() =>
                      handleReset({ preserveFormData: true, useSavedFormData: true })
                    }
                  >
                    <FiRefreshCw /> Исследовать еще раз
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
            <PriceQuestion locale="ru" researchId={researchId} />
          </div>
        )}

        {!isCompletedView && (
          <div className={styles.disclaimer}>
            <p>
              <strong>Важно:</strong> Это тестовая версия сервиса. Результаты
              могут быть неполными. Сервис использует AI-агенты, живой поиск для
              сбора и проверки данных.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}


