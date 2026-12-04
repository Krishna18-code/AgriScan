"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Languages } from "lucide-react";
import type { LocaleOption } from "@/i18n/locales";
import { setUserLocale } from "@/services/locale";

interface LanguageSwitcherProps {
  availableLocales: LocaleOption[];
}

export function LanguageSwitcher({ availableLocales }: LanguageSwitcherProps) {
  const router = useRouter();
  const currentLocale = useLocale();
  const t = useTranslations("Common");
  const [isPending, startTransition] = useTransition();

  function handleChange(nextCode: string) {
    if (nextCode === currentLocale) return;
    startTransition(async () => {
      await setUserLocale(nextCode);
      router.refresh();
    });
  }

  return (
    <label className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-[#b8d2b7] bg-[#f3f7f2] px-2.5 py-1 text-sm font-bold text-[#0f2414]">
      <Languages className="h-4 w-4 shrink-0 text-[#14532d]" aria-hidden="true" />
      <span className="sr-only">{t("languageLabel")}</span>
      <select
        aria-label={t("languageLabel")}
        value={currentLocale}
        disabled={isPending}
        onChange={(e) => handleChange(e.target.value)}
        className="cursor-pointer bg-transparent py-1 pr-1 text-sm font-extrabold text-[#0f2414] focus:outline-none disabled:opacity-60"
      >
        {availableLocales.map((loc) => (
          <option key={loc.code} value={loc.code}>
            {loc.nativeName}
          </option>
        ))}
      </select>
    </label>
  );
}
