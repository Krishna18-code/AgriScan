"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { BookOpen, Bug, Camera, Home, Sprout } from "lucide-react";
import type { LocaleOption } from "@/i18n/locales";
import { LanguageSwitcher } from "./LanguageSwitcher";

interface HeaderProps {
  availableLocales: LocaleOption[];
}

export function Header({ availableLocales }: HeaderProps) {
  const pathname = usePathname();
  const tNav = useTranslations("Nav");
  const tCommon = useTranslations("Common");

  const navItems = [
    { href: "/", label: tNav("home"), icon: Home },
    { href: "/scan", label: tNav("scan"), icon: Camera },
    { href: "/care", label: tNav("care"), icon: BookOpen },
    { href: "/diseases", label: tNav("diseases"), icon: Bug },
  ] as const;

  return (
    <header className="no-print sticky top-0 z-40 border-b-2 border-[#b8d2b7] bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link
          href="/"
          className="inline-flex min-h-12 items-center gap-2.5 rounded-xl pr-1 text-[#0f2414] transition-colors hover:text-[#15803d]"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#15803d] text-white shadow-xs">
            <Sprout className="h-6 w-6" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-lg font-extrabold tracking-tight text-[#0f2414] sm:text-xl">
              {tCommon("appName")}
            </span>
            <span className="text-xs font-semibold text-[#2c4631]">
              {tCommon("tagline")}
            </span>
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex min-h-12 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold transition-colors lg:text-base ${
                  isActive
                    ? "bg-[#dcfce7] text-[#14532d] ring-2 ring-[#15803d]"
                    : "text-[#0f2414] hover:bg-[#e6f2e4]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 lg:h-5 lg:w-5" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher availableLocales={availableLocales} />
          <Link
            href="/scan"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#15803d] px-3 py-2 text-sm font-bold text-white transition-colors hover:bg-[#14532d] md:hidden"
          >
            <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{tNav("scanShort")}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
