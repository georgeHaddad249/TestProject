"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { type Trip } from "@/app/actions/trips"
import { type ProgramItem } from "@/app/actions/program"
import { tripColor } from "@/lib/trip-colors"
import { formatDate, parseISO, toISO, todayISO } from "@/lib/dates"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, MapPin, Clock, CalendarDays, Dot } from "lucide-react"

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

type Segment = {
  trip: Trip
  colStart: number // 1-7
  span: number
  lane: number
  isStart: boolean
  isEnd: boolean
}

// Assign a stable lane per trip so its bar stays on the same row across weeks.
function assignLanes(trips: Trip[]): Map<number, number> {
  const sorted = [...trips].sort((a, b) =>
    a.startDate === b.startDate ? a.endDate.localeCompare(b.endDate) : a.startDate.localeCompare(b.startDate),
  )
  const laneEnds: string[] = [] // lane index -> last endDate occupied
  const lanes = new Map<number, number>()
  for (const t of sorted) {
    let lane = 0
    while (lane < laneEnds.length && laneEnds[lane] >= t.startDate) lane++
    laneEnds[lane] = t.endDate
    lanes.set(t.id, lane)
  }
  return lanes
}

export function CalendarView({ trips, program }: { trips: Trip[]; program: ProgramItem[] }) {
  const today = todayISO()
  const [cursor, setCursor] = useState(() => {
    const d = parseISO(today)
    return { year: d.getFullYear(), month: d.getMonth() }
  })
  const [selected, setSelected] = useState<string>(today)

  const lanes = useMemo(() => assignLanes(trips), [trips])
  const maxLane = useMemo(() => (lanes.size ? Math.max(...lanes.values()) : 0), [lanes])

  const programByDay = useMemo(() => {
    const m = new Map<string, ProgramItem[]>()
    program.forEach((p) => {
      const arr = m.get(p.day) ?? []
      arr.push(p)
      m.set(p.day, arr)
    })
    return m
  }, [program])

  const tripById = useMemo(() => {
    const m = new Map<number, Trip>()
    trips.forEach((t) => m.set(t.id, t))
    return m
  }, [trips])

  // Build the 6-week grid.
  const weeks = useMemo(() => {
    const first = new Date(cursor.year, cursor.month, 1)
    const startOffset = first.getDay()
    const gridStart = new Date(cursor.year, cursor.month, 1 - startOffset)
    const result: Date[][] = []
    for (let w = 0; w < 6; w++) {
      const row: Date[] = []
      for (let d = 0; d < 7; d++) {
        const day = new Date(gridStart)
        day.setDate(gridStart.getDate() + w * 7 + d)
        row.push(day)
      }
      result.push(row)
    }
    return result
  }, [cursor])

  // Compute trip segments per week (handles wrapping across week boundaries).
  function segmentsForWeek(week: Date[]): Segment[] {
    const weekStart = toISO(week[0])
    const weekEnd = toISO(week[6])
    const segs: Segment[] = []
    for (const trip of trips) {
      if (trip.endDate < weekStart || trip.startDate > weekEnd) continue
      const visibleStart = trip.startDate < weekStart ? weekStart : trip.startDate
      const visibleEnd = trip.endDate > weekEnd ? weekEnd : trip.endDate
      const colStart = parseISO(visibleStart).getDay() + 1
      const colEnd = parseISO(visibleEnd).getDay() + 1
      segs.push({
        trip,
        colStart,
        span: colEnd - colStart + 1,
        lane: lanes.get(trip.id) ?? 0,
        isStart: visibleStart === trip.startDate,
        isEnd: visibleEnd === trip.endDate,
      })
    }
    return segs
  }

  function shiftMonth(delta: number) {
    setCursor((c) => {
      const m = c.month + delta
      const year = c.year + Math.floor(m / 12)
      const month = ((m % 12) + 12) % 12
      return { year, month }
    })
  }

  function goToday() {
    const d = parseISO(today)
    setCursor({ year: d.getFullYear(), month: d.getMonth() })
    setSelected(today)
  }

  const laneCount = maxLane + 1
  // Height reserved for trip bars inside each cell.
  const barsHeight = Math.min(laneCount, 3) * 18 + 4

  const selectedTrips = trips.filter((t) => selected >= t.startDate && selected <= t.endDate)
  const selectedProgram = programByDay.get(selected) ?? []

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Calendar</h1>
          <p className="text-sm text-muted-foreground">Your trips and daily program at a glance.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={goToday} className="rounded-full">
            Today
          </Button>
          <div className="flex items-center rounded-full border bg-card">
            <button
              onClick={() => shiftMonth(-1)}
              className="rounded-l-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
              aria-label="Previous month"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              onClick={() => shiftMonth(1)}
              className="rounded-r-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
              aria-label="Next month"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <h2 className="font-display text-lg font-bold">
        {MONTHS[cursor.month]} {cursor.year}
      </h2>

      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="grid grid-cols-7 border-b bg-secondary/40">
          {WEEKDAYS.map((d) => (
            <div key={d} className="px-1 py-2 text-center text-xs font-semibold text-muted-foreground">
              <span className="hidden sm:inline">{d}</span>
              <span className="sm:hidden">{d[0]}</span>
            </div>
          ))}
        </div>

        <div>
          {weeks.map((week, wi) => {
            const segs = segmentsForWeek(week)
            return (
              <div key={wi} className="relative border-b last:border-b-0">
                {/* Day cells */}
                <div className="grid grid-cols-7">
                  {week.map((day) => {
                    const iso = toISO(day)
                    const inMonth = day.getMonth() === cursor.month
                    const isToday = iso === today
                    const isSelected = iso === selected
                    const hasProgram = (programByDay.get(iso) ?? []).length > 0
                    return (
                      <button
                        key={iso}
                        onClick={() => setSelected(iso)}
                        className={cn(
                          "flex min-h-[68px] flex-col items-stretch border-r px-1 pt-1 text-left last:border-r-0 sm:min-h-[96px]",
                          !inMonth && "bg-muted/30",
                          isSelected && "bg-primary/5 ring-2 ring-inset ring-primary/40",
                        )}
                      >
                        <div className="flex items-center justify-between px-1">
                          <span
                            className={cn(
                              "flex size-6 items-center justify-center rounded-full text-xs font-semibold",
                              isToday ? "bg-primary text-primary-foreground" : inMonth ? "text-foreground" : "text-muted-foreground/50",
                            )}
                          >
                            {day.getDate()}
                          </span>
                          {hasProgram && <span className="size-1.5 rounded-full bg-accent" />}
                        </div>
                        {/* spacer reserved for the absolutely-positioned bars */}
                        <div style={{ height: barsHeight }} aria-hidden />
                      </button>
                    )
                  })}
                </div>

                {/* Trip bars overlay */}
                <div
                  className="pointer-events-none absolute inset-x-0"
                  style={{ top: 30 }}
                >
                  {segs
                    .filter((s) => s.lane < 3)
                    .map((s) => {
                      const c = tripColor(s.trip.color)
                      return (
                        <Link
                          key={`${s.trip.id}-${wi}`}
                          href={`/trips/${s.trip.id}`}
                          className={cn(
                            "pointer-events-auto absolute flex h-4 items-center overflow-hidden text-[10px] font-semibold text-white shadow-sm",
                            c.bar,
                            s.isStart ? "ml-1 rounded-l-full pl-2" : "pl-1",
                            s.isEnd ? "mr-1 rounded-r-full pr-2" : "pr-1",
                          )}
                          style={{
                            left: `${((s.colStart - 1) / 7) * 100}%`,
                            width: `calc(${(s.span / 7) * 100}% ${s.isStart ? "- 4px" : ""} ${s.isEnd ? "- 4px" : ""})`,
                            top: s.lane * 18,
                          }}
                        >
                          {s.isStart && <span className="truncate">{s.trip.title}</span>}
                        </Link>
                      )
                    })}
                  {/* overflow indicator */}
                  {segs.some((s) => s.lane >= 3) && (
                    <span className="absolute right-2 text-[10px] font-medium text-muted-foreground" style={{ top: 3 * 18 }}>
                      +more
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Selected day detail */}
      <div className="rounded-2xl border bg-card p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <CalendarDays className="size-5 text-primary" />
          <h3 className="font-display text-lg font-bold">{formatDate(selected, { long: true })}</h3>
        </div>

        {selectedTrips.length === 0 && selectedProgram.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Nothing on this day.</p>
        ) : (
          <div className="mt-4 flex flex-col gap-4">
            {selectedTrips.length > 0 && (
              <div className="flex flex-col gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Trips</p>
                {selectedTrips.map((t) => {
                  const c = tripColor(t.color)
                  return (
                    <Link
                      key={t.id}
                      href={`/trips/${t.id}`}
                      className="flex items-center gap-3 rounded-xl border bg-background p-3 hover:bg-secondary/40"
                    >
                      <span className={cn("size-2.5 rounded-full", c.dot)} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold leading-tight">{t.title}</p>
                        {t.destination && (
                          <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                            <MapPin className="size-3" /> {t.destination}
                          </p>
                        )}
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}

            {selectedProgram.length > 0 && (
              <div className="flex flex-col gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Program</p>
                {selectedProgram
                  .slice()
                  .sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""))
                  .map((p) => {
                    const trip = tripById.get(p.tripId)
                    const c = trip ? tripColor(trip.color) : tripColor("sky")
                    return (
                      <div key={p.id} className="flex items-start gap-3 rounded-xl border bg-background p-3">
                        <span className="mt-0.5 inline-flex min-w-14 items-center gap-1 text-xs font-semibold text-primary">
                          {p.time ? (
                            <>
                              <Clock className="size-3.5" /> {p.time}
                            </>
                          ) : (
                            <span className="text-muted-foreground">All day</span>
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium leading-tight">{p.title}</p>
                          {trip && (
                            <p className="flex items-center gap-0.5 text-xs text-muted-foreground">
                              <span className={cn("size-2 rounded-full", c.dot)} />
                              <Dot className="size-3" />
                              {trip.title}
                            </p>
                          )}
                          {p.notes && <p className="mt-0.5 text-sm text-muted-foreground text-pretty">{p.notes}</p>}
                        </div>
                      </div>
                    )
                  })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
