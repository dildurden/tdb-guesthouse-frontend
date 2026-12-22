import { useI18n } from '../i18n/context'

export default function LanguageSwitch() {
  const { lang, setLang, t } = useI18n()
  const base = 'rounded border px-3 py-1'
  return (
    <div role="group" aria-label={t.language} className="flex gap-2">
      <button type="button" lang="en" aria-pressed={lang === 'en'} onClick={() => setLang('en')}
        className={`${base} ${lang === 'en' ? 'bg-gray-200 font-semibold' : ''}`}>
        English
      </button>
      <button type="button" lang="ml" aria-pressed={lang === 'ml'} onClick={() => setLang('ml')}
        className={`${base} ${lang === 'ml' ? 'bg-gray-200 font-semibold' : ''}`}>
        മലയാളം
      </button>
    </div>
  )
}
