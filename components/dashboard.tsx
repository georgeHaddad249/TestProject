"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { type Trip } from "@/app/actions/trips"
import { TripCard } from "@/components/trip-card"
import { TripFormDialog } from "@/components/trip-form-dialog"
import { Button } from "@/components/ui/button"
import { tripColor } from "@/lib/trip-colors"
import { daysUntil, formatRange, tripStatus } from "@/lib/dates"
import { cn } from "@/lib/utils"
import { Plus, Plane, MapPin, Compass } from "lucide-react"

export function Dashboard({ trips }: { trips: Trip[] }) {
  const [createOpen, setCreateOpen] = useState(false)

  const { ongoing, upcoming, past, hero } = useMemo(() => {
    const ongoing = trips.filter((t) => tripStatus(t.startDate, t.endDate) === "ongoing")
    const upcoming = trips.filter((t) => tripStatus(t.startDate, t.endDate) === "upcoming")
    const past = trips
      .filter((t) => tripStatus(t.startDate, t.endDate) === "past")
      .sort((a, b) => (a.startDate < b.startDate ? 1 : -1))
    const hero = ongoing[0] ?? upcoming[0] ?? null
    return { ongoing, upcoming, past, hero }
  }, [trips])

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Your trips</h1>
          <p className="text-sm text-muted-foreground">Every adventure, counted down.</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} className="shrink-0 rounded-full">
          <Plus className="size-4" /> <span className="hidden sm:inline">New trip</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>

      {hero && <HeroCountdown trip={hero} />}

      {trips.length === 0 && (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-card/50 px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
            <Compass className="size-7" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold">No trips yet</h2>
            <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground text-pretty">
              Add your first trip and we&apos;ll start the countdown for you.
            </p>
          </div>
          <Button onClick={() => setCreateOpen(true)} className="rounded-full">
            <Plus className="size-4" /> Add your first trip
          </Button>
        </div>
      )}

      {ongoing.length > 0 && (
        <Section title="Traveling now">
          {ongoing.map((t) => (
            <TripCard key={t.id} trip={t} />
          ))}
        </Section>
      )}

      {upcoming.length > 0 && (
        <Section title="Upcoming">
          {upcoming.map((t) => (
            <TripCard key={t.id} trip={t} />
          ))}
        </Section>
      )}

      {past.length > 0 && (
        <Section title="Past adventures">
          {past.map((t) => (
            <TripCard key={t.id} trip={t} />
          ))}
        </Section>
      )}

      <TripFormDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{title}</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  )
}

function HeroCountdown({ trip }: { trip: Trip }) {
  const c = tripColor(trip.color)
  const status = tripStatus(trip.startDate, trip.endDate)
  const d = daysUntil(trip.startDate)

  const big =
    status === "ongoing" ? "Now" : d === 0 ? "Today" : String(d)
  const small =
    status === "ongoing"
      ? "You're on this trip"
      : d === 0
        ? "Departure day!"
        : d === 1
          ? "day until you leave"
          : "days until you leave"

  return (
    <Link
      href={`/trips/${trip.id}`}
      className={cn(
        "relative block overflow-hidden rounded-3xl p-6 text-white shadow-lg sm:p-8",
        c.bar,
      )}
    >
      <div className="absolute -right-8 -top-10 opacity-15">
        <Plane className="size-44 -rotate-12" />
      </div>
      <div className="relative flex flex-col gap-4">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide backdrop-blur">
          {status === "ongoing" ? "Happening now" : "Next up"}
        </span>
        <div className="flex items-end gap-4">
          <span className="font-display text-6xl font-extrabold leading-none tracking-tight sm:text-7xl">{big}</span>
          <span className="pb-1.5 text-sm font-medium text-white/85">{small}</span>
        </div>
        <div>
          <h2 className="font-display text-2xl font-bold leading-tight text-balance sm:text-3xl">{trip.title}</h2>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-white/85">
            {trip.destination && (
              <span className="flex items-center gap-1">
                <MapPin className="size-4" /> {trip.destination}
              </span>
            )}
            <span>{formatRange(trip.startDate, trip.endDate)}</span>
          </p>
        </div>
      </div>
    </Link>
  )
}
