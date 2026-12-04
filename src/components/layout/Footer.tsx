"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Camera, Info, ShieldCheck, Sprout } from "lucide-react";
import { DisclaimerBanner } from "./DisclaimerBanner";

export function Footer() {
  const tNav = useTranslations("Nav");
  const tCommon = useTranslations("Common");

  return (
    <footer className="no-print mt-12 border-t-2 border-[#b8d2b7] bg-white pb-24 md:pb-8">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <DisclaimerBanner compact />

        <div className="flex flex-col justify-between gap-6 border-t border-[#d8e8d7] pt-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#dcfce7] text-[#14532d]">
              <Sprout className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-extrabold text-[#0f2414]">
                {tCommon("appName")}
              </p>
              <p className="text-sm text-[#2c4631]">{tNav("footerDesc")}</p>
            </div>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-3"
          >
            <Link
              href="/help"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-[#0f2414] hover:bg-[#e6f2e4]"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>{tNav("help")}</span>
            </Link>
            <Link
              href="/about"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-[#0f2414] hover:bg-[#e6f2e4]"
            >
              <Info className="h-4 w-4" aria-hidden="true" />
              <span>{tNav("about")}</span>
            </Link>
            <Link
              href="/privacy"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-[#0f2414] hover:bg-[#e6f2e4]"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{tNav("privacy")}</span>
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
