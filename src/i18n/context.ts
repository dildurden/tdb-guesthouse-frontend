import { createContext, useContext } from 'react'
import { ApiError } from '../api'
import { formatCheckIn, formatNight } from '../lib/format'
import { messages } from './messages'
import type { Lang, Messages } from './messages'

export interface I18n {
  lang: Lang
  setLang: (lang: Lang) => void
  t: Messages
  formatCheckIn: (iso: string) => string
  formatNight: (date: string) => string
  /** Guest house and room type names come from the API; show the translated name when there is one. */
  localizeHouse: (id: string, name: string) => string
  localizeRoomType: (name: string) => string
  /** Turns an error into text in the chosen language. */
  describeError: (error: Error) => string
}

export function makeI18n(lang: Lang, setLang: (lang: Lang) => void): I18n {
  const locale = lang === 'ml' ? 'ml-IN' : 'en-IN'
  const t = messages[lang]
  return {
    lang,
    setLang,
    t,
    formatCheckIn: (iso) => formatCheckIn(iso, locale),
    formatNight: (date) => formatNight(date, locale),
    localizeHouse: (id, name) => t.guestHouseNames[id] ?? name,
    localizeRoomType: (name) => t.roomTypeNames[name] ?? name,
    describeError: (error) => {
      if (lang === 'en') return error.message
      return error instanceof ApiError ? t.apiErrors[error.code] : t.apiErrors.UNKNOWN
    },
  }
}

// Without a provider (for example in older tests) the app simply stays in English.
export const I18nContext = createContext<I18n>(makeI18n('en', () => {}))

export const useI18n = () => useContext(I18nContext)
