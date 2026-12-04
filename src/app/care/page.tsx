import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { BookOpen } from "lucide-react";
import { CareGuideClient } from "@/components/care/CareGuideClient";

export const metadata: Metadata = {
  title: "Plant Care Guide",
  description:
    "Search any crop, vegetable, fruit, flower, or tree to see sunlight, watering, soil pH, spacing, fertiliser, and harvest time.",
};

export default async function CarePage() {
  const t = await getTranslations("Care");

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6 sm:p-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#dcfce7] px-3.5 py-1 text-sm font-bold text-[#14532d]">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>{t("badge")}</span>
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0f2414]">
          {t("title")}
        </h1>
        <p className="mt-2 max-w-2xl text-lg text-[#2c4631]">{t("subtitle")}</p>
      </section>

      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-3xl border-2 border-[#b8d2b7] bg-white" />
        }
      >
        <CareGuideClient />
      </Suspense>
    </div>
  );
}
