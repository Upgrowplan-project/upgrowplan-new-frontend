import type { Metadata } from "next";
import { buildMetadata, pageMeta } from "@/lib/seo/metadata";
import {
  itemListSchema,
  breadcrumbSchema,
  breadcrumbs,
  solutionData,
  faqSchema,
  pageFaqs,
} from "@/lib/seo/jsonld";
import { JsonLd } from "@/components/JsonLd";
import FaqSection from "@/components/FaqSection";
import SolutionsPageEn from "./page.en";
import SolutionsPageRu from "./page.ru";

const SITE_URL = "https://www.upgrowplan.com";

type Params = { params: { locale: string } };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const locale = params.locale === "ru" ? "ru" : "en";
  const meta = pageMeta.solutions;
  const path = locale === "ru" ? meta.ruPath : meta.enPath;
  return buildMetadata({ locale, path, ...meta });
}

export default function SolutionsLocalePage({ params }: Params) {
  const locale = params.locale === "ru" ? "ru" : "en";
  const faqTitle = locale === "ru" ? "Вопросы об инструментах" : "Questions About Our Tools";

  // [22.12.2026] fin-buddy and Social Plan Master redirect to other pages; «plan» duplicates «planMaster» (same URL)
  const HIDDEN_IN_LIST = new Set(["finBuddy", "socialPlanMaster", "plan"]);
  const listItems = Object.entries(solutionData).filter(([key]) => !HIDDEN_IN_LIST.has(key)).map(([, val], i) => ({
    position: i + 1,
    name: val[locale].name,
    description: val[locale].description,
    url: `${SITE_URL}${locale === "ru" ? "/ru" : ""}${val.url}`,
  }));

  return (
    <>
      <JsonLd
        data={[
          itemListSchema(listItems),
          breadcrumbSchema(breadcrumbs.solutions(locale)),
          faqSchema(pageFaqs.solutions[locale]),
        ]}
      />
      {locale === "ru" ? <SolutionsPageRu /> : <SolutionsPageEn />}
      <FaqSection items={pageFaqs.solutions[locale]} title={faqTitle} />
    </>
  );
}
