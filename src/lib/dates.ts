const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

/** The next `count` nights as YYYY-MM-DD, in Indian Standard Time. */
export function nextNights(now: number, count = 7): string[] {
  return Array.from({ length: count }, (_, i) =>
    new Date(now + IST_OFFSET_MS + i * DAY_MS).toISOString().slice(0, 10),
  )
}
