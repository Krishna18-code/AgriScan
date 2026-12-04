"use client";

import { useTranslations } from "next-intl";
import { AlertTriangle } from "lucide-react";

interface DisclaimerBannerProps {
  compact?: boolean;
}

export function DisclaimerBanner({ compact = false }: DisclaimerBannerProps) {
  const t = useTranslations("Common");

  return (
    <aside
      aria-label="Guidance disclaimer"
      className={`rounded-2xl border-2 border-[#d97706] bg-[#fef3c7] text-[#78350f] ${
        compact ? "px-4 py-3" : "px-5 py-4"
      }`}
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          className="mt-0.5 h-6 w-6 shrink-0 text-[#b45309]"
          aria-hidden="true"
        />
        <p className="text-base font-semibold leading-snug">
          {t("disclaimer")}
        </p>
      </div>
    </aside>
  );
}
