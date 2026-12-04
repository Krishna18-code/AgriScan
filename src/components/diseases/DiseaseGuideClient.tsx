"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertCircle,
  Bug,
  FlaskConical,
  Info,
  Leaf,
  Loader2,
  PhoneCall,
  RefreshCw,
  Search,
  ShieldAlert,
  Sprout,
} from "lucide-react";
import {
  DiseaseEntryResponseSchema,
  type DiseaseGuide,
} from "@/lib/gemini/schemas";

interface DiseaseResponsePayload {
  query: string;
  plantType: string;
  locale: string;
  generatedAt: string;
  entry: DiseaseGuide;
}

export function DiseaseGuideClient() {
  const locale = useLocale();
  const t = useTranslations("Diseases");
  const tCommon = useTranslations("Common");

  const quickTopics = t.raw("quickTopics") as string[];
  const plantTypes = [
    { value: "all", label: t("filterAll") },
    { value: "vegetable", label: t("filterVegetable") },
    { value: "fruit", label: t("filterFruit") },
    { value: "cereal", label: t("filterCereal") },
    { value: "flower", label: t("filterFlower") },
    { value: "tree", label: t("filterTree") },
    { value: "herb", label: t("filterHerb") },
  ] as const;

  const [query, setQuery] = useState("");
  const [plantType, setPlantType] = useState<string>("all");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<DiseaseResponsePayload | null>(null);

  async function searchDisease(topicToSearch: string, selectedType = plantType) {
    const trimmed = topicToSearch.trim();
    if (!trimmed) {
      setErrorMessage(t("emptyErr"));
      return;
    }

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setErrorMessage(tCommon("offlineDisease"));
      return;
    }

    setErrorMessage(null);

    const cacheKey = `agriscan:disease:${locale}:${selectedType}:${trimmed.toLowerCase()}`;
    try {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached) as Partial<DiseaseResponsePayload>;
        const valid = DiseaseEntryResponseSchema.safeParse(parsed.entry);
        if (valid.success && parsed.query && parsed.generatedAt) {
          setResult({
            query: parsed.query,
            plantType: parsed.plantType ?? selectedType,
            locale: parsed.locale ?? locale,
            generatedAt: parsed.generatedAt,
            entry: valid.data,
          });
          return;
        }
      }
    } catch {
      // Ignore storage read issues
    }

    setLoading(true);
    try {
      const res = await fetch("/api/diseases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: trimmed,
          plantType: selectedType,
          locale,
        }),
      });

      const payload = (await res.json()) as
        | DiseaseResponsePayload
        | { error?: string };

      if (!res.ok || !("entry" in payload)) {
        setErrorMessage(
          "error" in payload && payload.error
            ? payload.error
            : "Could not load the disease guide. Please try again."
        );
        return;
      }

      setResult(payload);
      try {
        sessionStorage.setItem(cacheKey, JSON.stringify(payload));
      } catch {
        // Ignore storage quota issues
      }
    } catch {
      setErrorMessage(
        "Could not reach the server. Please check your internet and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const entry = result?.entry;

  return (
    <div className="space-y-6">
      <section
        aria-label={t("badge")}
        className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-5 sm:p-6"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void searchDisease(query);
          }}
          className="grid gap-3 md:grid-cols-[1fr_200px_auto]"
        >
          <label className="block">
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

          <label className="block">
            <span className="sr-only">{t("filterAll")}</span>
            <select
              value={plantType}
              onChange={(e) => setPlantType(e.target.value)}
              className="min-h-14 w-full rounded-2xl border-2 border-[#b8d2b7] bg-[#f3f7f2] px-3.5 py-3 text-base font-bold text-[#0f2414]"
            >
              {plantTypes.map((pt) => (
                <option key={pt.value} value={pt.value}>
                  {pt.label}
                </option>
              ))}
            </select>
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
            {quickTopics.map((topic) => (
              <button
                key={topic}
                type="button"
                disabled={loading}
                onClick={() => {
                  setQuery(topic);
                  void searchDisease(topic);
                }}
                className="inline-flex min-h-11 items-center rounded-xl border border-[#b8d2b7] bg-[#f3f7f2] px-3.5 py-2 text-sm font-bold text-[#14532d] transition-colors hover:bg-[#dcfce7] disabled:opacity-50"
              >
                {topic}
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
              onClick={() => void searchDisease(query)}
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
          aria-label="Loading disease guide"
          className="space-y-4"
        >
          <div className="h-32 animate-pulse rounded-3xl border-2 border-[#b8d2b7] bg-white" />
          <div className="h-48 animate-pulse rounded-3xl border-2 border-[#b8d2b7] bg-white" />
        </div>
      )}

      {entry && !loading && (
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
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-extrabold uppercase text-[#14532d]">
                {entry.problem_type.replace("_", " ")}
              </span>
              <span className="rounded-full border border-[#d97706] bg-[#fef3c7] px-3 py-1 text-xs font-extrabold uppercase text-[#78350f]">
                {t("typicalSeverity")}: {entry.severity_typical}
              </span>
            </div>

            <h2 className="mt-3 text-3xl font-extrabold text-[#0f2414]">
              {entry.disease_name}
            </h2>
            <p className="mt-3 rounded-2xl bg-[#f3f7f2] p-4 text-lg font-medium text-[#0f2414]">
              {entry.summary_simple}
            </p>

            {entry.affected_plants.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-[#2c4631]">
                  {t("affectedLabel")}
                </span>
                {entry.affected_plants.map((plant) => (
                  <span
                    key={plant}
                    className="rounded-full bg-[#e6f2e4] px-3 py-1 text-sm font-bold text-[#14532d]"
                  >
                    {plant}
                  </span>
                ))}
              </div>
            )}
          </section>

          <div className="grid gap-5 md:grid-cols-2">
            <section className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6">
              <h3 className="flex items-center gap-2 text-xl font-extrabold text-[#0f2414]">
                <Bug className="h-6 w-6 text-[#b45309]" aria-hidden="true" />
                <span>{t("signsHeading")}</span>
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-base text-[#2c4631]">
                {entry.symptoms.map((sym, i) => (
                  <li key={i}>{sym}</li>
                ))}
              </ul>
            </section>

            <section className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6">
              <h3 className="text-xl font-extrabold text-[#0f2414]">
                {t("causesHeading")}
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-base text-[#2c4631]">
                {entry.causes.map((cause, i) => (
                  <li key={i}>{cause}</li>
                ))}
              </ul>
            </section>
          </div>

          <section className="grid gap-5 md:grid-cols-2">
            <div className="rounded-3xl border-2 border-[#86efac] bg-[#f0fdf4] p-6">
              <h3 className="flex items-center gap-2 text-xl font-extrabold text-[#14532d]">
                <Leaf className="h-6 w-6" aria-hidden="true" />
                <span>{t("organicHeading")}</span>
              </h3>
              <div className="mt-4 space-y-3">
                {entry.organic_treatment.map((opt, idx) => (
                  <div key={idx} className="rounded-2xl bg-white p-4">
                    <p className="font-extrabold text-[#0f2414]">{opt.title}</p>
                    <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-[#2c4631]">
                      {opt.steps.map((s, sIdx) => (
                        <li key={sIdx}>{s}</li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border-2 border-[#fdba74] bg-[#fff7ed] p-6">
              <h3 className="flex items-center gap-2 text-xl font-extrabold text-[#9a3412]">
                <FlaskConical className="h-6 w-6" aria-hidden="true" />
                <span>{t("chemicalHeading")}</span>
              </h3>
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#ea580c] bg-[#ffedd5] p-3 text-sm font-bold text-[#9a3412]">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{entry.chemical_safety_warning}</span>
              </div>
              <div className="mt-3 space-y-3">
                {entry.chemical_treatment.map((opt, idx) => (
                  <div key={idx} className="rounded-2xl bg-white p-4">
                    <p className="font-extrabold text-[#0f2414]">{opt.title}</p>
                    <p className="mt-1 text-sm text-[#2c4631]">
                      {opt.how_to_use}
                    </p>
                    <p className="mt-1.5 text-xs font-bold text-[#9a3412]">
                      {t("safetyLabel")} {opt.safety_note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className="grid gap-5 md:grid-cols-2">
            <section className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6">
              <h3 className="flex items-center gap-2 text-xl font-extrabold text-[#0f2414]">
                <Sprout className="h-6 w-6 text-[#15803d]" aria-hidden="true" />
                <span>{t("preventionHeading")}</span>
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-base text-[#2c4631]">
                {entry.prevention.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </section>

            <section className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6">
              <h3 className="flex items-center gap-2 text-xl font-extrabold text-[#0f2414]">
                <PhoneCall className="h-6 w-6 text-[#b45309]" aria-hidden="true" />
                <span>{t("expertHeading")}</span>
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-base text-[#2c4631]">
                {entry.when_to_call_expert.map((sign, i) => (
                  <li key={i}>{sign}</li>
                ))}
              </ul>
            </section>
          </div>
        </article>
      )}
    </div>
  );
}
