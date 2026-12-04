"use server";

import { cookies, headers } from "next/headers";
import {
  LOCALE_COOKIE_NAME,
  resolveSupportedLocale,
} from "@/i18n/locales";

export async function getUserLocale(): Promise<string> {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  if (cookieLocale) {
    return resolveSupportedLocale(cookieLocale);
  }

  const headersList = await headers();
  const acceptLanguage = headersList.get("accept-language");
  if (acceptLanguage) {
    const primary = acceptLanguage.split(",")[0]?.trim();
    return resolveSupportedLocale(primary);
  }

  return resolveSupportedLocale(undefined);
}

export async function setUserLocale(nextLocale: string): Promise<string> {
  const safeLocale = resolveSupportedLocale(nextLocale);
  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE_NAME, safeLocale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  return safeLocale;
}
