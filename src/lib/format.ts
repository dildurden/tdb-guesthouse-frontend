/** Check-in date and time, always shown in IST whatever the device time zone. */
export const formatCheckIn = (iso: string) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(iso))

/** A night (YYYY-MM-DD) as a readable date. */
export const formatNight = (date: string) =>
  new Intl.DateTimeFormat('en-IN', { dateStyle: 'full', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`),
  )
