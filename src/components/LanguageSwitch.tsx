import { useI18n } from "../i18n/context";

export default function LanguageSwitch() {
  const { lang, setLang, t } = useI18n();
  const base = "rounded-full px-3 py-1 text-sm font-semibold transition-colors";
  const on = "bg-white text-crimson";
  const off = "text-white hover:bg-white/15";
  return (
    <div
      role="group"
      aria-label={t.language}
      className="inline-flex gap-1 rounded-full border border-white/40 p-1"
    >
      <button
        type="button"
        lang="en"
        aria-pressed={lang === "en"}
        onClick={() => setLang("en")}
        className={`${base} ${lang === "en" ? on : off}`}
      >
        English
      </button>
      <button
        type="button"
        lang="ml"
        aria-pressed={lang === "ml"}
        onClick={() => setLang("ml")}
        className={`${base} ${lang === "ml" ? on : off}`}
      >
        മലയാളം
      </button>
    </div>
  );
}
