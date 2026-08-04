export type TripColorKey = "sky" | "coral" | "emerald" | "violet" | "amber" | "rose"

export const TRIP_COLORS: Record<
  TripColorKey,
  { label: string; dot: string; bar: string; soft: string; text: string; ring: string }
> = {
  sky: {
    label: "Ocean",
    dot: "bg-sky-500",
    bar: "bg-sky-500",
    soft: "bg-sky-100 text-sky-800 border-sky-200",
    text: "text-sky-700",
    ring: "ring-sky-400",
  },
  coral: {
    label: "Coral",
    dot: "bg-orange-500",
    bar: "bg-orange-500",
    soft: "bg-orange-100 text-orange-800 border-orange-200",
    text: "text-orange-700",
    ring: "ring-orange-400",
  },
  emerald: {
    label: "Palm",
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
    soft: "bg-emerald-100 text-emerald-800 border-emerald-200",
    text: "text-emerald-700",
    ring: "ring-emerald-400",
  },
  violet: {
    label: "Dusk",
    dot: "bg-violet-500",
    bar: "bg-violet-500",
    soft: "bg-violet-100 text-violet-800 border-violet-200",
    text: "text-violet-700",
    ring: "ring-violet-400",
  },
  amber: {
    label: "Sand",
    dot: "bg-amber-500",
    bar: "bg-amber-500",
    soft: "bg-amber-100 text-amber-900 border-amber-200",
    text: "text-amber-700",
    ring: "ring-amber-400",
  },
  rose: {
    label: "Sunset",
    dot: "bg-rose-500",
    bar: "bg-rose-500",
    soft: "bg-rose-100 text-rose-800 border-rose-200",
    text: "text-rose-700",
    ring: "ring-rose-400",
  },
}

export const TRIP_COLOR_KEYS = Object.keys(TRIP_COLORS) as TripColorKey[]

export function tripColor(key: string) {
  return TRIP_COLORS[(key as TripColorKey) in TRIP_COLORS ? (key as TripColorKey) : "sky"]
}
