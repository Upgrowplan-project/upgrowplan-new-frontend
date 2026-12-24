import type { Metadata } from "next";
import { buildMetadata, pageMeta } from "@/lib/seo/metadata";
import PricingPage from "../../pricing/PricingPage";

type Params = { params: { locale: string } };

// [24.12.2026 · owner «pricing — 2+1», «это на обсуждение и проверку гипотез»] the prices are a test of planned plans
// while MarketSense is a free beta — kept out of search (noindex + next-sitemap exclude) so search engines and AI
// assistants don't quote «Upgrowplan costs $19» against the fact sheet (INFO.md §0: free beta by invitation).
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const locale = params.locale === "ru" ? "ru" : "en";
  const meta = pageMeta.pricing;
  const path = locale === "ru" ? meta.ruPath : meta.enPath;
  return {
    ...buildMetadata({ locale, path, ...meta }),
    robots: { index: false, follow: true },
  };
}

export default function Page({ params }: Params) {
  return <PricingPage locale={params.locale === "ru" ? "ru" : "en"} />;
}
