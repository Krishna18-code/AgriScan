import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  Apple,
  BookOpen,
  Bug,
  Camera,
  CheckCircle2,
  Flower2,
  Leaf,
  ShieldCheck,
  Sparkles,
  Sprout,
  Trees,
  Wheat,
} from "lucide-react";

export default async function HomePage() {
  const t = await getTranslations("Home");

  const steps = [
    { number: "1", title: t("step1Title"), body: t("step1Body") },
    { number: "2", title: t("step2Title"), body: t("step2Body") },
    { number: "3", title: t("step3Title"), body: t("step3Body") },
  ];

  const categories = [
    { label: t("catVegetables"), icon: Sprout },
    { label: t("catFruits"), icon: Apple },
    { label: t("catCereals"), icon: Wheat },
    { label: t("catFlowers"), icon: Flower2 },
    { label: t("catTrees"), icon: Trees },
    { label: t("catHerbs"), icon: Leaf },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6 shadow-xs sm:p-10">
        <div className="max-w-3xl space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#dcfce7] px-4 py-1.5 text-sm font-extrabold text-[#14532d]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{t("badge")}</span>
          </span>

          <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-[#0f2414] sm:text-5xl">
            {t("heroTitle")}
          </h1>

          <p className="text-lg leading-relaxed text-[#2c4631] sm:text-xl">
            {t("heroSubtitle")}
          </p>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap">
            <Link
              href="/scan"
              className="inline-flex min-h-14 items-center justify-center gap-2.5 rounded-2xl bg-[#15803d] px-6 py-3.5 text-lg font-extrabold text-white transition-colors hover:bg-[#14532d]"
            >
              <Camera className="h-6 w-6 shrink-0" aria-hidden="true" />
              <span>{t("ctaScan")}</span>
            </Link>

            <Link
              href="/care"
              className="inline-flex min-h-14 items-center justify-center gap-2.5 rounded-2xl border-2 border-[#15803d] bg-[#f3f7f2] px-6 py-3.5 text-lg font-bold text-[#14532d] transition-colors hover:bg-[#dcfce7]"
            >
              <BookOpen className="h-6 w-6 shrink-0" aria-hidden="true" />
              <span>{t("ctaCare")}</span>
            </Link>

            <Link
              href="/diseases"
              className="inline-flex min-h-14 items-center justify-center gap-2.5 rounded-2xl border-2 border-[#b8d2b7] bg-white px-5 py-3.5 text-lg font-bold text-[#0f2414] transition-colors hover:bg-[#e6f2e4]"
            >
              <Bug className="h-6 w-6 shrink-0 text-[#b45309]" aria-hidden="true" />
              <span>{t("ctaDiseases")}</span>
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="how-it-works-heading" className="space-y-4">
        <h2
          id="how-it-works-heading"
          className="text-2xl font-extrabold text-[#0f2414]"
        >
          {t("stepsTitle")}
        </h2>

        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((step) => (
            <article
              key={step.number}
              className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#15803d] text-xl font-extrabold text-white">
                {step.number}
              </span>
              <h3 className="mt-4 text-xl font-extrabold text-[#0f2414]">
                {step.title}
              </h3>
              <p className="mt-2 text-base text-[#2c4631]">{step.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="plants-heading"
        className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6 sm:p-8"
      >
        <h2
          id="plants-heading"
          className="text-2xl font-extrabold text-[#0f2414]"
        >
          {t("categoriesTitle")}
        </h2>
        <p className="mt-1 text-base text-[#2c4631]">
          {t("categoriesSubtitle")}
        </p>

        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <li
                key={category.label}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-[#d8e8d7] bg-[#f3f7f2] p-4 text-center"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#dcfce7] text-[#14532d]">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="text-sm font-bold text-[#0f2414]">
                  {category.label}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#dcfce7] text-[#14532d]">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-xl font-extrabold text-[#0f2414]">
              {t("honestyTitle")}
            </h2>
          </div>
          <p className="mt-3 text-base text-[#2c4631]">{t("honestyBody")}</p>
          <Link
            href="/about"
            className="mt-4 inline-flex min-h-11 items-center font-bold text-[#14532d] underline underline-offset-4 hover:text-[#15803d]"
          >
            {t("honestyLink")}
          </Link>
        </div>

        <div className="rounded-3xl border-2 border-[#b8d2b7] bg-white p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#dcfce7] text-[#14532d]">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-xl font-extrabold text-[#0f2414]">
              {t("privacyTitle")}
            </h2>
          </div>
          <p className="mt-3 text-base text-[#2c4631]">{t("privacyBody")}</p>
          <Link
            href="/privacy"
            className="mt-4 inline-flex min-h-11 items-center font-bold text-[#14532d] underline underline-offset-4 hover:text-[#15803d]"
          >
            {t("privacyLink")}
          </Link>
        </div>
      </section>
    </div>
  );
}
