
"use client";

import { getTranslations } from "@/lib/i18n/translations";

export function useTranslation() {
  const locale = process.env.NEXT_PUBLIC_DEFAULT_LOCALE || "en-GB";

  return getTranslations(locale);
}
