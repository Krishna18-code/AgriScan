"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { BookOpen, Bug, Camera, Home } from "lucide-react";

export function BottomNav() {
  const pathname = usePathname();
  const t = useTranslations("Nav");

  const mobileNav = [
    { href: "/", label: t("home"), icon: Home },
    { href: "/scan", label: t("scanShort"), icon: Camera },
    { href: "/care", label: t("careShort"), icon: BookOpen },
    { href: "/diseases", label: t("diseases"), icon: Bug },
  ] as const;

  return (
    <nav
      aria-label="Mobile navigation"
      className="no-print fixed right-0 bottom-0 left-0 z-40 border-t-2 border-[#b8d2b7] bg-white md:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4 gap-1 px-2 py-1.5">
        {mobileNav.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-1.5 text-xs font-bold transition-colors ${
                  isActive
                    ? "bg-[#dcfce7] text-[#14532d]"
                    : "text-[#2c4631] hover:bg-[#e6f2e4]"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
