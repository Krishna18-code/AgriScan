"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  BookOpen,
  Camera,
  CheckCircle2,
  Droplets,
  FlaskConical,
  HelpCircle,
  Leaf,
  PhoneCall,
  Printer,
  ShieldAlert,
  Sparkles,
  Sprout,
  Sun,
} from "lucide-react";
import {
  DiagnosisResponseSchema,
  type DiagnosisResult,
} from "@/lib/gemini/schemas";

export interface StoredScanRecord {
  id: string;
  createdAt: string;
  locale: string;
  diagnosis: DiagnosisResult;
  photoPreviews?: Array<{ label: string; dataUrl: string }>;
}

const SEVERITY_STYLES: Record<string, string> = {
  low: "bg-[#fef3c7] text-[#78350f] border-[#d97706]",
  medium: "bg-[#ffedd5] text-[#9a3412] border-[#ea580c]",
  high: "bg-[#fee2e2] text-[#991b1b] border-[#dc2626]",
  none: "bg-[#dcfce7] text-[#14532d] border-[#15803d]",
};

function subscribeToStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function parseStoredScan(raw: string | null): StoredScanRecord | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StoredScanRecord>;
    const validDiagnosis = DiagnosisResponseSchema.safeParse(parsed.diagnosis);
    if (!validDiagnosis.success || !parsed.id || !parsed.createdAt) {
      return null;
    }

    return {
      id: parsed.id,
      createdAt: parsed.createdAt,
      locale: parsed.locale ?? "en",
      diagnosis: validDiagnosis.data,
      photoPreviews: Array.isArray(parsed.photoPreviews)
        ? parsed.photoPreviews
        : [],
    };
  } catch {
    return null;
  }
}

export function ResultView() {
  const searchParams = useSearchParams();
  const scanId = searchParams.get("id");
  const t = useTranslations("Result");

  const rawStored = useSyncExternalStore(
    subscribeToStorage,
    () => {
      try {
        return (
          (scanId
            ? sessionStorage.getItem(`agriscan:result:${scanId}`)
            : null) ?? sessionStorage.getItem("agriscan:last_result")
        );
      } catch {
        return null;
      }
    },
    () => "__SSR__"
  );

  const hydrated = rawStored !== "__SSR__";
  const record = useMemo(
    () => (hydrated ? parseStoredScan(rawStored) : null),
    [hydrated, rawStored]
  );

  if (!hydrated) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Loading result">
        <div className="h-36 animate-pulse rounded-3xl border-2 border-[#b8d2b7] bg-white" />
        <div className="h-48 animate-pulse rounded-3xl border-2 border-[#b8d2b7] bg-white" />
      </div>
    );
  }

  if (!record) {
    return (
      <section className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6 text-center sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#dcfce7] text-[#14532d]">
          <Camera className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold text-[#0f2414]">
          {t("emptyTitle")}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-base text-[#2c4631]">
          {t("emptyBody")}
        </p>
        <div className="mt-6">
          <Link
            href="/scan"
            className="inline-flex min-h-14 items-center justify-center gap-2.5 rounded-2xl bg-[#15803d] px-6 py-3.5 text-lg font-extrabold text-white hover:bg-[#14532d]"
          >
            <Camera className="h-5 w-5" aria-hidden="true" />
            <span>{t("emptyBtn")}</span>
          </Link>
        </div>
      </section>
    );
  }

  const { diagnosis, createdAt, photoPreviews } = record;
  const isUncertainOrLow =
    !diagnosis.is_plant_image ||
    !diagnosis.image_quality_ok ||
    diagnosis.health_status === "not_sure" ||
    diagnosis.confidence < 60;

  const statusConfig =
    diagnosis.health_status === "healthy"
      ? {
          label: t("statusHealthy"),
          badgeClass: "border-[#15803d] bg-[#dcfce7] text-[#14532d]",
          icon: CheckCircle2,
        }
      : diagnosis.health_status === "problem_found"
        ? {
            label: t("statusProblem"),
            badgeClass: "border-[#dc2626] bg-[#fee2e2] text-[#991b1b]",
            icon: AlertTriangle,
          }
        : {
            label: t("statusUnsure"),
            badgeClass: "border-[#d97706] bg-[#fef3c7] text-[#78350f]",
            icon: HelpCircle,
          };

  const StatusIcon = statusConfig.icon;
  const formattedDate = new Date(createdAt).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const confidenceLabel =
    diagnosis.confidence >= 75
      ? t("confHigh")
      : diagnosis.confidence >= 55
        ? t("confMod")
        : t("confLow");

  const showPrimaryProblem =
    diagnosis.health_status !== "healthy" ||
    diagnosis.primary_problem.type !== "none";

  return (
    <article className="space-y-6">
      <div className="hidden border-b-2 border-black pb-3 print:block">
        <p className="text-xl font-extrabold">{t("printHeader")}</p>
        <p className="text-sm">{t("checkedOn", { date: formattedDate })}</p>
      </div>

      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#b8d2b7] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/scan"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#15803d] px-4 py-2 text-base font-extrabold text-white hover:bg-[#14532d]"
          >
            <Camera className="h-5 w-5" aria-hidden="true" />
            <span>{t("scanAnother")}</span>
          </Link>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-[#15803d] bg-[#f3f7f2] px-4 py-2 text-base font-bold text-[#14532d] hover:bg-[#dcfce7]"
          >
            <Printer className="h-5 w-5" aria-hidden="true" />
            <span>{t("printPdf")}</span>
          </button>

          {diagnosis.is_plant_image &&
            diagnosis.plant_common_name.toLowerCase() !== "unknown plant" && (
              <Link
                href={`/care?plant=${encodeURIComponent(diagnosis.plant_common_name)}`}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-[#b8d2b7] bg-white px-4 py-2 text-base font-bold text-[#0f2414] hover:bg-[#e6f2e4]"
              >
                <BookOpen className="h-5 w-5" aria-hidden="true" />
                <span>{t("fullCareGuide")}</span>
              </Link>
            )}
        </div>
        <p className="text-xs font-medium text-[#2c4631]">{t("pdfTip")}</p>
      </div>

      <section className="print-avoid-break rounded-3xl border-2 border-[#b8d2b7] bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-2 rounded-full border-2 px-3.5 py-1 text-sm font-extrabold ${statusConfig.badgeClass}`}
              >
                <StatusIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{statusConfig.label}</span>
              </span>
              <span className="rounded-full bg-[#e6f2e4] px-3 py-1 text-xs font-bold uppercase text-[#14532d]">
                {diagnosis.plant_type}
              </span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#0f2414]">
              {diagnosis.plant_common_name}
            </h1>
            <p className="text-base italic text-[#2c4631]">
              {diagnosis.plant_scientific_name}
            </p>
            <p className="text-xs font-semibold text-[#2c4631]">
              {t("checkedOn", { date: formattedDate })}
            </p>
          </div>

          <div className="w-full rounded-2xl border-2 border-[#d8e8d7] bg-[#f3f7f2] p-4 sm:w-64">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-bold text-[#2c4631]">
                {t("aiConfidence")}
              </span>
              <span className="text-2xl font-extrabold text-[#0f2414]">
                {diagnosis.confidence}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={diagnosis.confidence}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={t("aiConfidence")}
              className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[#d8e8d7]"
            >
              <div
                className={`h-full rounded-full ${
                  diagnosis.confidence >= 75
                    ? "bg-[#15803d]"
                    : diagnosis.confidence >= 55
                      ? "bg-[#d97706]"
                      : "bg-[#dc2626]"
                }`}
                style={{ width: `${diagnosis.confidence}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs font-bold text-[#2c4631]">
              {confidenceLabel}
            </p>
          </div>
        </div>

        <p className="mt-5 rounded-2xl bg-[#f3f7f2] p-4 text-lg font-medium text-[#0f2414]">
          {diagnosis.summary_simple}
        </p>

        {photoPreviews && photoPreviews.length > 0 && (
          <div className="mt-5 grid grid-cols-3 gap-3 sm:max-w-lg">
            {photoPreviews.map((item, idx) => (
              <figure
                key={`${item.label}-${idx}`}
                className="overflow-hidden rounded-2xl border border-[#b8d2b7] bg-[#f3f7f2]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.dataUrl}
                  alt={`Uploaded plant photo ${idx + 1}: ${item.label}`}
                  className="aspect-square w-full object-cover"
                />
                <figcaption className="px-2 py-1 text-center text-xs font-semibold text-[#2c4631]">
                  {item.label}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {isUncertainOrLow && (
        <section
          aria-label={t("uncertainTitle")}
          className="print-avoid-break rounded-3xl border-2 border-[#d97706] bg-[#fef3c7] p-6 text-[#78350f]"
        >
          <div className="flex items-start gap-3">
            <Camera
              className="mt-1 h-7 w-7 shrink-0 text-[#b45309]"
              aria-hidden="true"
            />
            <div className="space-y-3">
              <h2 className="text-xl font-extrabold">{t("uncertainTitle")}</h2>
              <p className="text-base font-medium">
                {diagnosis.retake_guidance || t("uncertainFallback")}
              </p>
              <div className="no-print flex flex-wrap gap-3 pt-1">
                <Link
                  href="/scan"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#b45309] px-5 py-2.5 text-base font-extrabold text-white hover:bg-[#92400e]"
                >
                  <Camera className="h-5 w-5" aria-hidden="true" />
                  <span>{t("retakePhoto")}</span>
                </Link>
                <Link
                  href="/help"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-[#b45309] bg-white px-4 py-2.5 text-base font-bold text-[#78350f] hover:bg-[#fffbeb]"
                >
                  <span>{t("photoTips")}</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {showPrimaryProblem && (
        <section className="print-avoid-break rounded-3xl border-2 border-[#b8d2b7] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold uppercase text-[#2c4631]">
                {t("mainFinding")}
              </p>
              <h2 className="text-2xl font-extrabold text-[#0f2414]">
                {diagnosis.primary_problem.name}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#b8d2b7] bg-[#f3f7f2] px-3 py-1 text-sm font-bold text-[#0f2414]">
                {diagnosis.primary_problem.type.replace("_", " ")}
              </span>
              <span
                className={`rounded-full border px-3 py-1 text-sm font-extrabold uppercase ${
                  SEVERITY_STYLES[diagnosis.primary_problem.severity] ??
                  SEVERITY_STYLES.low
                }`}
              >
                {t("severity")}: {diagnosis.primary_problem.severity}
              </span>
            </div>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-[#d8e8d7] bg-[#f3f7f2] p-4">
              <h3 className="text-lg font-extrabold text-[#0f2414]">
                {t("whatYouSee")}
              </h3>
              {diagnosis.primary_problem.visible_symptoms.length > 0 ? (
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-base text-[#2c4631]">
                  {diagnosis.primary_problem.visible_symptoms.map((sym, i) => (
                    <li key={i}>{sym}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-base text-[#2c4631]">
                  {t("noSymptoms")}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-[#d8e8d7] bg-[#f3f7f2] p-4">
              <h3 className="text-lg font-extrabold text-[#0f2414]">
                {t("likelyCauses")}
              </h3>
              {diagnosis.primary_problem.likely_causes.length > 0 ? (
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-base text-[#2c4631]">
                  {diagnosis.primary_problem.likely_causes.map((cause, i) => (
                    <li key={i}>{cause}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-base text-[#2c4631]">{t("noCauses")}</p>
              )}
            </div>
          </div>
        </section>
      )}

      {diagnosis.possible_problems.length > 0 && (
        <section className="print-avoid-break rounded-3xl border-2 border-[#b8d2b7] bg-white p-6 sm:p-8">
          <h2 className="text-xl font-extrabold text-[#0f2414]">
            {t("otherPossible")}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {diagnosis.possible_problems.map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                className="rounded-2xl border-2 border-[#d8e8d7] bg-[#f3f7f2] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase text-[#14532d]">
                    #{idx + 1} · {item.type.replace("_", " ")}
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-sm font-extrabold text-[#0f2414]">
                    {item.confidence}%
                  </span>
                </div>
                <p className="mt-2 text-lg font-extrabold text-[#0f2414]">
                  {item.name}
                </p>
                <p className="mt-1 text-sm text-[#2c4631]">
                  {item.short_reason}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {(diagnosis.treatment.immediate_actions.length > 0 ||
        diagnosis.treatment.organic_options.length > 0 ||
        diagnosis.treatment.chemical_options.length > 0) && (
        <section className="space-y-5 rounded-3xl border-2 border-[#b8d2b7] bg-white p-6 sm:p-8">
          <h2 className="text-2xl font-extrabold text-[#0f2414]">
            {t("treatmentHeading")}
          </h2>

          {diagnosis.treatment.immediate_actions.length > 0 && (
            <div className="print-avoid-break rounded-2xl border border-[#d8e8d7] bg-[#f3f7f2] p-4">
              <h3 className="flex items-center gap-2 text-lg font-extrabold text-[#0f2414]">
                <Sparkles className="h-5 w-5 text-[#15803d]" aria-hidden="true" />
                <span>{t("startNow")}</span>
              </h3>
              <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-base text-[#2c4631]">
                {diagnosis.treatment.immediate_actions.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            <div className="print-avoid-break rounded-2xl border-2 border-[#86efac] bg-[#f0fdf4] p-5">
              <h3 className="flex items-center gap-2 text-lg font-extrabold text-[#14532d]">
                <Leaf className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{t("organicTitle")}</span>
              </h3>
              {diagnosis.treatment.organic_options.length > 0 ? (
                <div className="mt-3 space-y-4">
                  {diagnosis.treatment.organic_options.map((opt, idx) => (
                    <div key={idx} className="rounded-xl bg-white p-3.5">
                      <p className="font-extrabold text-[#0f2414]">
                        {opt.title}
                      </p>
                      <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-sm text-[#2c4631]">
                        {opt.steps.map((s, sIdx) => (
                          <li key={sIdx}>{s}</li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-[#2c4631]">
                  {t("organicFallback")}
                </p>
              )}
            </div>

            <div className="print-avoid-break rounded-2xl border-2 border-[#fdba74] bg-[#fff7ed] p-5">
              <h3 className="flex items-center gap-2 text-lg font-extrabold text-[#9a3412]">
                <FlaskConical className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{t("chemicalTitle")}</span>
              </h3>

              <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#ea580c] bg-[#ffedd5] p-3 text-sm font-bold text-[#9a3412]">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{diagnosis.treatment.chemical_safety_warning}</span>
              </div>

              {diagnosis.treatment.chemical_options.length > 0 ? (
                <div className="mt-3 space-y-3">
                  {diagnosis.treatment.chemical_options.map((opt, idx) => (
                    <div key={idx} className="rounded-xl bg-white p-3.5">
                      <p className="font-extrabold text-[#0f2414]">
                        {opt.title}
                      </p>
                      <p className="mt-1 text-sm text-[#2c4631]">
                        {opt.how_to_use}
                      </p>
                      <p className="mt-1.5 text-xs font-bold text-[#9a3412]">
                        {t("safetyLabel")}: {opt.safety_note} ({t("followLabel")})
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-[#7c2d12]">
                  {t("chemicalFallback")}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <section className="print-avoid-break rounded-3xl border-2 border-[#b8d2b7] bg-white p-6">
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#0f2414]">
            <Sprout className="h-6 w-6 text-[#15803d]" aria-hidden="true" />
            <span>{t("preventHeading")}</span>
          </h2>
          {diagnosis.prevention_tips.length > 0 ? (
            <ul className="mt-3 list-disc space-y-2 pl-5 text-base text-[#2c4631]">
              {diagnosis.prevention_tips.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-base text-[#2c4631]">
              {t("preventFallback")}
            </p>
          )}
        </section>

        <section className="print-avoid-break rounded-3xl border-2 border-[#b8d2b7] bg-white p-6">
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#0f2414]">
            <PhoneCall className="h-6 w-6 text-[#b45309]" aria-hidden="true" />
            <span>{t("expertHeading")}</span>
          </h2>
          {diagnosis.when_to_call_expert.length > 0 ? (
            <ul className="mt-3 list-disc space-y-2 pl-5 text-base text-[#2c4631]">
              {diagnosis.when_to_call_expert.map((sign, i) => (
                <li key={i}>{sign}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-base text-[#2c4631]">
              {t("expertFallback")}
            </p>
          )}
        </section>
      </div>

      <section className="print-avoid-break rounded-3xl border-2 border-[#b8d2b7] bg-white p-6">
        <h2 className="text-xl font-extrabold text-[#0f2414]">
          {t("quickCareHeading", { plant: diagnosis.plant_common_name })}
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-[#f3f7f2] p-4">
            <p className="flex items-center gap-2 font-extrabold text-[#0f2414]">
              <Sun className="h-5 w-5 text-[#b45309]" aria-hidden="true" />
              <span>{t("sunlight")}</span>
            </p>
            <p className="mt-1 text-sm text-[#2c4631]">
              {diagnosis.care_quick_tips.sunlight}
            </p>
          </div>
          <div className="rounded-2xl bg-[#f3f7f2] p-4">
            <p className="flex items-center gap-2 font-extrabold text-[#0f2414]">
              <Droplets className="h-5 w-5 text-[#15803d]" aria-hidden="true" />
              <span>{t("water")}</span>
            </p>
            <p className="mt-1 text-sm text-[#2c4631]">
              {diagnosis.care_quick_tips.water}
            </p>
          </div>
          <div className="rounded-2xl bg-[#f3f7f2] p-4">
            <p className="flex items-center gap-2 font-extrabold text-[#0f2414]">
              <Sprout className="h-5 w-5 text-[#14532d]" aria-hidden="true" />
              <span>{t("soil")}</span>
            </p>
            <p className="mt-1 text-sm text-[#2c4631]">
              {diagnosis.care_quick_tips.soil}
            </p>
          </div>
        </div>
      </section>

      <aside
        aria-label="Diagnosis disclaimer"
        className="print-avoid-break rounded-2xl border-2 border-[#d97706] bg-[#fef3c7] px-5 py-4 text-[#78350f]"
      >
        <p className="text-base font-bold">{diagnosis.disclaimer}</p>
      </aside>
    </article>
  );
}
