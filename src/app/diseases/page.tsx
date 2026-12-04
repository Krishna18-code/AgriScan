import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Bug } from "lucide-react";
import { DiseaseGuideClient } from "@/components/diseases/DiseaseGuideClient";

export const metadata: Metadata = {
  title: "Disease & Pest Library",
  description:
    "Search any plant disease, pest, or nutrient problem to see simple symptoms, organic and chemical treatments, and prevention tips.",
};

export default async function DiseasesPage() {
  const t = await getTranslations("Diseases");

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6 sm:p-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#dcfce7] px-3.5 py-1 text-sm font-bold text-[#14532d]">
          <Bug className="h-4 w-4" aria-hidden="true" />
          <span>{t("badge")}</span>
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0f2414]">
          {t("title")}
        </h1>
        <p className="mt-2 max-w-2xl text-lg text-[#2c4631]">{t("subtitle")}</p>
      </section>

      <DiseaseGuideClient />
    </div>
  );
}
