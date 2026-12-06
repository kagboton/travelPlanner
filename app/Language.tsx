"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Locale } from "../lib/locale";
import { translator } from "../lib/messages";

const LanguageContext = createContext<Locale>("fr-CA");

export function LanguageProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LanguageContext.Provider value={locale}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const locale = useContext(LanguageContext);
  return { locale, t: translator(locale) };
}
