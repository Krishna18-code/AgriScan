import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  ArrowLeft,
  CheckCircle2,
  HeartHandshake,
  HelpCircle,
  Languages,
  Sprout,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About AgriScan AI",
  description:
    "Learn how AgriScan AI helps farmers and home gardeners check plant health in simple everyday language.",
};

const PRINCIPLES = [
  {
    icon: CheckCircle2,
    title: "Simple words, no confusing jargon",
    body: "Every plant check and care guide uses short sentences and everyday words. When a scientific term is needed, we explain it inside brackets right away.",
  },
  {
    icon: HelpCircle,
    title: "Honest answers — never guessing",
    body: "You always see a confidence percentage. If a photo is blurry, dark, or shows more than one possible problem, we tell you honestly and explain how to take a clearer shot.",
  },
  {
    icon: HeartHandshake,
    title: "Safe organic and chemical options",
    body: "When a plant has a problem, we share practical home or organic steps alongside chemical options, always reminding you to read and follow the label carefully.",
  },
  {
    icon: Languages,
    title: "Built for mobile phones and slow networks",
    body: "Photos are shrunk safely inside your phone browser before upload so scans use less mobile data, with big buttons and high contrast for bright sunlight.",
  },
];

export default async function AboutPage() {
  const t = await getTranslations("About");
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
        <span className="inline-flex items-center gap-2 rounded-full bg-[#dcfce7] px-3.5 py-1 text-sm font-bold text-[#14532d]">
          <Sprout className="h-4 w-4" aria-hidden="true" />
          <span>{t("badge")}</span>
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0f2414]">
          {t("title")}
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-[#2c4631]">{t("subtitle")}</p>
      </section>

      <section
        aria-label="Our core promises"
        className="grid gap-4 sm:grid-cols-2"
      >
        {PRINCIPLES.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.title}
              className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#dcfce7] text-[#14532d]">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-xl font-extrabold text-[#0f2414]">
                {item.title}
              </h2>
              <p className="mt-2 text-base text-[#2c4631]">{item.body}</p>
            </article>
          );
        })}
      </section>

      <section className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6 sm:p-8">
        <h2 className="text-2xl font-extrabold text-[#0f2414]">
          What happens during a plant check?
        </h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          <li className="rounded-2xl border border-[#d8e8d7] bg-[#f3f7f2] p-4">
            <span className="text-sm font-extrabold text-[#15803d]">
              STEP 1
            </span>
            <p className="mt-1 font-bold text-[#0f2414]">
              You take 1–3 photos
            </p>
            <p className="mt-1 text-base text-[#2c4631]">
              Your phone shrinks the photo size first to save mobile data and
              remove location details.
            </p>
          </li>
          <li className="rounded-2xl border border-[#d8e8d7] bg-[#f3f7f2] p-4">
            <span className="text-sm font-extrabold text-[#15803d]">
              STEP 2
            </span>
            <p className="mt-1 font-bold text-[#0f2414]">
              AI checks plant &amp; symptoms
            </p>
            <p className="mt-1 text-base text-[#2c4631]">
              Our server securely asks Google Gemini Vision to examine the leaf,
              pest, or fruit and return structured simple notes.
            </p>
          </li>
          <li className="rounded-2xl border border-[#d8e8d7] bg-[#f3f7f2] p-4">
            <span className="text-sm font-extrabold text-[#15803d]">
              STEP 3
            </span>
            <p className="mt-1 font-bold text-[#0f2414]">
              You get clear next steps
            </p>
            <p className="mt-1 text-base text-[#2c4631]">
              See what may be wrong, how sure the AI is, safe treatments,
              prevention tips, and when to call a local expert.
            </p>
          </li>
        </ol>
      </section>
    </div>
  );
}
