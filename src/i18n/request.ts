import { getRequestConfig } from "next-intl/server";
import { loadLocaleMessages } from "@/i18n/locales";
import { getUserLocale } from "@/services/locale";

export default getRequestConfig(async () => {
  const locale = await getUserLocale();
  const messages = loadLocaleMessages(locale);

  return {
    locale,
    messages,
  };
});
