import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { type Locale, type Translations, getTranslations, getMetalName } from "./translations";

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Translations;
  m: (id: string, fallback: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(() => {
    const saved = localStorage.getItem("projeto-terra-locale");
    return (saved === "en" || saved === "pt" || saved === "ru") ? saved : "pt";
  });

  function handleSetLocale(newLocale: Locale) {
    setLocale(newLocale);
    localStorage.setItem("projeto-terra-locale", newLocale);
  }

  const t = getTranslations(locale);
  const m = useCallback(
    (id: string, fallback: string) => getMetalName(locale, id, fallback),
    [locale]
  );

  return (
    <I18nContext.Provider value={{ locale, setLocale: handleSetLocale, t, m }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
