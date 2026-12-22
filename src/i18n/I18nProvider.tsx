import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { I18nContext, makeI18n } from './context'
import type { Lang } from './messages'

const STORAGE_KEY = 'lang'

function readSavedLang(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'ml' ? 'ml' : 'en'
  } catch {
    return 'en' // storage blocked: just use English
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readSavedLang)

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // not remembered, but the switch still works for this visit
    }
  }, [])

  // Screen readers pick the right voice from the page language.
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo(() => makeI18n(lang, setLang), [lang, setLang])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
