"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertCircle,
  Bug,
  Calendar,
  Clock,
  Droplets,
  FlaskConical,
  Info,
  Loader2,
  RefreshCw,
  Ruler,
  Search,
  Sprout,
  Sun,
  Thermometer,
} from "lucide-react";
import {
  PlantCareResponseSchema,
  type PlantCareGuide,
} from "@/lib/gemini/schemas";

interface CareResponsePayload {
  plantName: string;
  locale: string;
  generatedAt: string;
  guide: PlantCareGuide;
}

export function CareGuideClient() {
  const searchParams = useSearchParams();
  const initialPlant = searchParams.get("plant")?.trim() ?? "";
  const locale = useLocale();
  const t = useTranslations("Care");
  const tCommon = useTranslations("Common");

  const quickPlants = t.raw("quickPlants") as string[];

  const [query, setQuery] = useState(initialPlant);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CareResponsePayload | null>(null);
  const autoSearchedRef = useRef(false);

  const searchPlant = useCallback(
    async (plantToSearch: string) => {
      const trimmed = plantToSearch.trim();
      if (!trimmed) {
        setErrorMessage(t("emptyErr"));
        return;
      }

      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setErrorMessage(tCommon("offlineCare"));
        return;
      }

      setErrorMessage(null);

      const cacheKey = `agriscan:care:${locale}:${trimmed.toLowerCase()}`;
      try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached) as Partial<CareResponsePayload>;
          const valid = PlantCareResponseSchema.safeParse(parsed.guide);
          if (valid.success && parsed.plantName && parsed.generatedAt) {
            setResult({
              plantName: parsed.plantName,
              locale: parsed.locale ?? locale,
              generatedAt: parsed.generatedAt,
              guide: valid.data,
            });
            return;
          }
        }
      } catch {
        // Ignore storage read issues
      }

      setLoading(true);
      try {
        const res = await fetch("/api/care", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plantName: trimmed, locale }),
        });

        const payload = (await res.json()) as
          | CareResponsePayload
          | { error?: string };

        if (!res.ok || !("guide" in payload)) {
          setErrorMessage(
            "error" in payload && payload.error
              ? payload.error
              : "Could not load the care guide. Please try again."
          );
          return;
        }

        setResult(payload);
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify(payload));
        } catch {
          // Ignore sessionStorage quota issues
        }
      } catch {
        setErrorMessage(
          "Could not reach the server. Please check your internet and try again."
        );
      } finally {
        setLoading(false);
      }
    },
    [locale, t, tCommon]
  );

  useEffect(() => {
    if (initialPlant && !autoSearchedRef.current) {
      autoSearchedRef.current = true;
      void searchPlant(initialPlant);
    }
  }, [initialPlant, searchPlant]);

  const guide = result?.guide;

  return (
    <div className="space-y-6">
      <section
        aria-label={t("badge")}
        className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-5 sm:p-6"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void searchPlant(query);
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <label className="flex-1">
            <span className="sr-only">{t("badge")}</span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("placeholder")}
              maxLength={80}
              className="min-h-14 w-full rounded-2xl border-2 border-[#b8d2b7] bg-[#f3f7f2] px-4 py-3 text-lg font-medium text-[#0f2414] placeholder:text-[#4c6650]"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-[#15803d] px-6 py-3 text-lg font-extrabold text-white transition-colors hover:bg-[#14532d] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                <span>{tCommon("searching")}</span>
              </>
            ) : (
              <>
                <Search className="h-5 w-5" aria-hidden="true" />
                <span>{t("searchBtn")}</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-4">
          <p className="text-sm font-bold text-[#2c4631]">
            {t("popularLabel")}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {quickPlants.map((name) => (
              <button
                key={name}
                type="button"
                disabled={loading}
                onClick={() => {
                  setQuery(name);
                  void searchPlant(name);
                }}
                className="inline-flex min-h-11 items-center rounded-xl border border-[#b8d2b7] bg-[#f3f7f2] px-3.5 py-2 text-sm font-bold text-[#14532d] transition-colors hover:bg-[#dcfce7] disabled:opacity-50"
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {errorMessage && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-[#dc2626] bg-[#fef2f2] p-4 text-[#991b1b] sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-6 w-6 shrink-0" aria-hidden="true" />
            <p className="text-base font-bold">{errorMessage}</p>
          </div>
          {query.trim() && !loading && (
            <button
              type="button"
              onClick={() => void searchPlant(query)}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#991b1b] px-4 py-2 text-sm font-bold text-white hover:bg-[#7f1d1d]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>{tCommon("tryAgain")}</span>
            </button>
          )}
        </div>
      )}

      {loading && (
        <div
          aria-busy="true"
          aria-label="Loading plant care guide"
          className="space-y-4"
        >
          <div className="h-32 animate-pulse rounded-3xl border-2 border-[#b8d2b7] bg-white" />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="h-28 animate-pulse rounded-2xl border-2 border-[#b8d2b7] bg-white" />
            <div className="h-28 animate-pulse rounded-2xl border-2 border-[#b8d2b7] bg-white" />
          </div>
        </div>
      )}

      {guide && !loading && (
        <article className="space-y-6">
          <aside
            aria-label="AI generated notice"
            className="flex items-start gap-3 rounded-2xl border-2 border-[#d97706] bg-[#fef3c7] px-5 py-3.5 text-[#78350f]"
          >
            <Info
              className="mt-0.5 h-5 w-5 shrink-0 text-[#b45309]"
              aria-hidden="true"
            />
            <p className="text-base font-bold">{tCommon("aiNotReviewed")}</p>
          </aside>

          <section className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6 sm:p-8">
            <span className="rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-extrabold uppercase text-[#14532d]">
              {guide.plant_type}
            </span>
            <h2 className="mt-2 text-3xl font-extrabold text-[#0f2414]">
              {guide.common_name}
            </h2>
            <p className="text-base italic text-[#2c4631]">
              {guide.scientific_name}
            </p>
            <p className="mt-4 rounded-2xl bg-[#f3f7f2] p-4 text-lg font-medium text-[#0f2414]">
              {guide.summary_simple}
            </p>
          </section>

          <section
            aria-label="Growing requirements"
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <CareCard icon={Sun} title={t("sunlight")} value={guide.sunlight} />
            <CareCard icon={Droplets} title={t("water")} value={guide.water} />
            <CareCard
              icon={Sprout}
              title={t("soilType")}
              value={guide.soil_type}
            />
            <CareCard
              icon={FlaskConical}
              title={t("soilPh")}
              value={guide.soil_ph}
            />
            <CareCard
              icon={Thermometer}
              title={t("temperature")}
              value={guide.temperature}
            />
            <CareCard
              icon={Calendar}
              title={t("season")}
              value={guide.season_best_time}
            />
            <CareCard icon={Ruler} title={t("spacing")} value={guide.spacing} />
            <CareCard
              icon={Sprout}
              title={t("fertiliser")}
              value={guide.fertiliser}
            />
            <CareCard
              icon={Clock}
              title={t("harvest")}
              value={guide.days_to_harvest}
            />
          </section>

          <section className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6">
            <h3 className="flex items-center gap-2 text-xl font-extrabold text-[#0f2414]">
              <Bug className="h-6 w-6 text-[#b45309]" aria-hidden="true" />
              <span>{t("pestsHeading")}</span>
            </h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {guide.common_pests_and_diseases.map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="rounded-2xl border border-[#d8e8d7] bg-[#f3f7f2] p-4"
                >
                  <p className="text-lg font-extrabold text-[#0f2414]">
                    {item.name}
                  </p>
                  <p className="mt-1 text-sm text-[#2c4631]">
                    <strong>{t("signLabel")}</strong> {item.quick_sign}
                  </p>
                  <p className="mt-1 text-sm text-[#14532d]">
                    <strong>{t("helpsLabel")}</strong> {item.quick_tip}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {guide.simple_tips.length > 0 && (
            <section className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6">
              <h3 className="text-xl font-extrabold text-[#0f2414]">
                {t("tipsHeading")}
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-base text-[#2c4631]">
                {guide.simple_tips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </section>
          )}
        </article>
      )}
    </div>
  );
}

function CareCard({
  icon: Icon,
  title,
  value,
}: {
  icon: typeof Sun;
  title: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border-2 border-[#b8d2b7] bg-white p-5">
      <div className="flex items-center gap-2.5 text-[#14532d]">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#dcfce7]">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <h3 className="text-lg font-extrabold text-[#0f2414]">{title}</h3>
      </div>
      <p className="mt-3 text-base text-[#2c4631]">{value}</p>
    </div>
  );
}
