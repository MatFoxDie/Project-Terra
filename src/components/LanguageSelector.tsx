import { useI18n, type Locale } from "../i18n";

const locales: { code: Locale; label: string }[] = [
  { code: "pt", label: "PT" },
  { code: "en", label: "EN" },
  { code: "ru", label: "RU" },
];

export function LanguageSelector() {
  const { locale, setLocale } = useI18n();

  return (
    <div className="language-selector">
      {locales.map((l) => (
        <button
          key={l.code}
          className={`lang-btn ${locale === l.code ? "active" : ""}`}
          onClick={() => setLocale(l.code)}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
