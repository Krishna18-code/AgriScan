import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Focus,
  Images,
  Sun,
  XCircle,
} from "lucide-react";
import { PhotoGuideTabs } from "@/components/help/PhotoGuideTabs";

export const metadata: Metadata = {
  title: "How to Take a Good Plant Photo",
  description:
    "Simple tips for farmers and gardeners to capture sharp, clear plant photos for accurate help.",
};

const DOS = [
  {
    icon: Sun,
    title: "Use bright natural daylight",
    body: "Step outside or near a window. Morning or late afternoon light shows true leaf colors best.",
  },
  {
    icon: Focus,
    title: "Keep the leaf sharp and still",
    body: "Hold your phone steady for 1 second. Tap the sick spot on your screen before pressing the shutter.",
  },
  {
    icon: Images,
    title: "Take up to 3 helpful angles",
    body: "Photo 1: close-up of a damaged leaf. Photo 2: the whole plant. Photo 3: fruit, stem, or leaf underside.",
  },
];

const DONTS = [
  "Avoid dark night photos or harsh flashlight glare.",
  "Do not stand too far away where the plant looks tiny.",
  "Avoid wind blur — gently steady the stem with your other hand.",
  "Keep fingers, soil clumps, or shadows off the camera lens.",
];

export default async function HelpPage() {
  const t = await getTranslations("Help");
  const tCommon = await getTranslations("Common");

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-base font-bold text-[#14532d] hover:bg-[#dcfce7]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>{tCommon("backHome")}</span>
        </Link>
      </div>

      <section className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#dcfce7] px-3.5 py-1 text-sm font-bold text-[#14532d]">
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>{t("badge")}</span>
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#0f2414]">
              {t("title")}
            </h1>
            <p className="max-w-2xl text-lg text-[#2c4631]">
              {t("subtitle")}
            </p>
          </div>
        </div>
      </section>

      <section
        aria-label="Visual comparison of good and unclear plant photos"
        className="grid gap-5 md:grid-cols-2"
      >
        <div className="rounded-3xl border-2 border-[#15803d] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2.5 text-[#14532d]">
            <CheckCircle2 className="h-7 w-7 shrink-0" aria-hidden="true" />
            <h2 className="text-xl font-extrabold">{t("goodHeading")}</h2>
          </div>

          <div className="mt-4 flex h-44 items-center justify-center rounded-2xl border-2 border-dashed border-[#86efac] bg-[#f0fdf4] p-4">
            <svg
              viewBox="0 0 240 140"
              className="h-full w-full max-w-[240px]"
              role="img"
              aria-label="Illustration of a sharp, centered leaf in bright daylight"
            >
              <rect
                x="10"
                y="10"
                width="220"
                height="120"
                rx="14"
                fill="#ffffff"
                stroke="#15803d"
                strokeWidth="3"
              />
              <circle cx="195" cy="34" r="14" fill="#fde047" />
              <path
                d="M70 105 C70 50, 120 28, 165 40 C155 88, 120 112, 70 105 Z"
                fill="#22c55e"
                stroke="#14532d"
                strokeWidth="3"
              />
              <path
                d="M70 105 L148 48"
                stroke="#14532d"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="115" cy="70" r="6" fill="#b45309" />
              <circle cx="132" cy="60" r="4.5" fill="#b45309" />
              <rect
                x="56"
                y="24"
                width="124"
                height="92"
                rx="8"
                fill="none"
                stroke="#15803d"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
            </svg>
          </div>

          <ul className="mt-4 space-y-3">
            {DOS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#dcfce7] text-[#14532d]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-bold text-[#0f2414]">{item.title}</p>
                    <p className="text-base text-[#2c4631]">{item.body}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="rounded-3xl border-2 border-[#dc2626] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2.5 text-[#991b1b]">
            <XCircle className="h-7 w-7 shrink-0" aria-hidden="true" />
            <h2 className="text-xl font-extrabold">{t("badHeading")}</h2>
          </div>

          <div className="mt-4 flex h-44 items-center justify-center rounded-2xl border-2 border-dashed border-[#fca5a5] bg-[#fef2f2] p-4">
            <svg
              viewBox="0 0 240 140"
              className="h-full w-full max-w-[240px]"
              role="img"
              aria-label="Illustration of a dark, blurry, off-center leaf"
            >
              <rect
                x="10"
                y="10"
                width="220"
                height="120"
                rx="14"
                fill="#1f2937"
                stroke="#dc2626"
                strokeWidth="3"
              />
              <path
                d="M150 112 C155 88, 178 78, 200 84 C194 104, 176 116, 150 112 Z"
                fill="#4b5563"
                opacity="0.65"
              />
              <circle cx="65" cy="60" r="24" fill="#374151" opacity="0.7" />
              <text
                x="120"
                y="56"
                textAnchor="middle"
                fill="#fca5a5"
                fontSize="14"
                fontWeight="bold"
              >
                Too dark &amp; far away
              </text>
            </svg>
          </div>

          <ul className="mt-4 space-y-3">
            {DONTS.map((tip) => (
              <li key={tip} className="flex items-start gap-3">
                <XCircle
                  className="mt-0.5 h-6 w-6 shrink-0 text-[#dc2626]"
                  aria-hidden="true"
                />
                <span className="text-base font-medium text-[#0f2414]">
                  {tip}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <PhotoGuideTabs />
    </div>
  );
}
