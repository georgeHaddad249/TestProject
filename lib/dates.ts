// All trip dates are stored as YYYY-MM-DD strings (date-only, no timezone).

export function todayISO(): string {
  const d = new Date()
  return toISO(d)
}

export function toISO(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

// Parse a YYYY-MM-DD string as a local date (avoids UTC shift).
export function parseISO(s: string): Date {
  const [y, m, d] = s.split("-").map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

export function daysBetween(fromISO: string, toISODate: string): number {
  const a = parseISO(fromISO)
  const b = parseISO(toISODate)
  return Math.round((b.getTime() - a.getTime()) / 86400000)
}

// Days until a trip starts (negative if already started/past).
export function daysUntil(startISO: string): number {
  return daysBetween(todayISO(), startISO)
}

export function tripLengthDays(startISO: string, endISO: string): number {
  return daysBetween(startISO, endISO) + 1
}

export type TripStatus = "upcoming" | "ongoing" | "past"

export function tripStatus(startISO: string, endISO: string): TripStatus {
  const today = todayISO()
  if (today < startISO) return "upcoming"
  if (today > endISO) return "past"
  return "ongoing"
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

export function formatDate(s: string, opts?: { long?: boolean; year?: boolean }): string {
  const d = parseISO(s)
  const month = opts?.long ? MONTHS_LONG[d.getMonth()] : MONTHS[d.getMonth()]
  const year = opts?.year === false ? "" : `, ${d.getFullYear()}`
  return `${month} ${d.getDate()}${year}`
}

export function formatRange(startISO: string, endISO: string): string {
  const a = parseISO(startISO)
  const b = parseISO(endISO)
  const sameYear = a.getFullYear() === b.getFullYear()
  const sameMonth = sameYear && a.getMonth() === b.getMonth()
  if (sameMonth) {
    return `${MONTHS[a.getMonth()]} ${a.getDate()}–${b.getDate()}, ${b.getFullYear()}`
  }
  if (sameYear) {
    return `${MONTHS[a.getMonth()]} ${a.getDate()} – ${MONTHS[b.getMonth()]} ${b.getDate()}, ${b.getFullYear()}`
  }
  return `${formatDate(startISO)} – ${formatDate(endISO)}`
}

export function formatShekel(amount: number | string): string {
  const n = typeof amount === "string" ? Number(amount) : amount
  return `₪${(isNaN(n) ? 0 : n).toLocaleString("en-US", {
    minimumFractionDigits: n % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`
}
