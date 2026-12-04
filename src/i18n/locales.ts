import fs from "fs";
import path from "path";

export interface LocaleOption {
  code: string;
  nativeName: string;
  englishName: string;
}

export const DEFAULT_LOCALE = "en";
export const LOCALE_COOKIE_NAME = "NEXT_LOCALE";

const MESSAGES_DIR = path.join(process.cwd(), "messages");

/**
 * Discovers supported languages from messages/*.json so adding a new language
 * (such as Tamil, Telugu, Marathi, or Bengali) only requires adding a JSON file.
 */
export function getAvailableLocales(): LocaleOption[] {
  try {
    const files = fs
      .readdirSync(MESSAGES_DIR)
      .filter((file) => file.endsWith(".json"));

    const discovered: LocaleOption[] = [];
    for (const file of files) {
      const fallbackCode = file.replace(/\.json$/, "");
      try {
        const raw = fs.readFileSync(path.join(MESSAGES_DIR, file), "utf8");
        const parsed = JSON.parse(raw) as {
          _meta?: Partial<LocaleOption>;
        };
        discovered.push({
          code: parsed._meta?.code || fallbackCode,
          nativeName: parsed._meta?.nativeName || fallbackCode.toUpperCase(),
          englishName: parsed._meta?.englishName || fallbackCode.toUpperCase(),
        });
      } catch {
        // Skip malformed files safely
      }
    }

    if (discovered.length === 0) {
      return [{ code: "en", nativeName: "English", englishName: "English" }];
    }

    // Keep English first, then sort alphabetically by code
    return discovered.sort((a, b) => {
      if (a.code === DEFAULT_LOCALE) return -1;
      if (b.code === DEFAULT_LOCALE) return 1;
      return a.code.localeCompare(b.code);
    });
  } catch {
    return [{ code: "en", nativeName: "English", englishName: "English" }];
  }
}

export function resolveSupportedLocale(candidate: string | undefined | null): string {
  if (!candidate) return DEFAULT_LOCALE;
  const normalized = candidate.trim().toLowerCase().split("-")[0];
  const locales = getAvailableLocales();
  return locales.some((loc) => loc.code === normalized)
    ? normalized
    : DEFAULT_LOCALE;
}

export function loadLocaleMessages(locale: string): Record<string, unknown> {
  const safeLocale = resolveSupportedLocale(locale);
  const filePath = path.join(MESSAGES_DIR, `${safeLocale}.json`);
  const raw = fs.readFileSync(filePath, "utf8");
  return JSON.parse(raw) as Record<string, unknown>;
}
