export type Locale = 'en-IN' | 'ml-IN'

/** Check-in date and time, always shown in IST whatever the device time zone. */
export const formatCheckIn = (iso: string, locale: Locale = 'en-IN') =>
  new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(iso))

/** A night (YYYY-MM-DD) as a readable date in the chosen language. */
export const formatNight = (date: string, locale: Locale = 'en-IN') =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`),
  )
