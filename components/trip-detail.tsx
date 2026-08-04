"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { type Trip, deleteTrip } from "@/app/actions/trips"
import { type Reservation } from "@/app/actions/reservations"
import { type Expense } from "@/app/actions/expenses"
import { type ProgramItem } from "@/app/actions/program"
import { TripFormDialog } from "@/components/trip-form-dialog"
import { ReservationsTab } from "@/components/reservations-tab"
import { ExpensesTab } from "@/components/expenses-tab"
import { ProgramTab } from "@/components/program-tab"
import { tripColor } from "@/lib/trip-colors"
import { daysUntil, formatRange, tripLengthDays, tripStatus } from "@/lib/dates"
import { cn } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"
import { ArrowLeft, MapPin, Pencil, Trash2, MoreVertical, CalendarRange, Ticket, Wallet } from "lucide-react"

export function TripDetail({
  trip,
  reservations,
  expenses,
  program,
}: {
  trip: Trip
  reservations: Reservation[]
  expenses: Expense[]
  program: ProgramItem[]
}) {
  const router = useRouter()
  const [editOpen, setEditOpen] = useState(false)
  const c = tripColor(trip.color)
  const status = tripStatus(trip.startDate, trip.endDate)
  const d = daysUntil(trip.startDate)
  const length = tripLengthDays(trip.startDate, trip.endDate)

  const countdown =
    status === "ongoing"
      ? "Traveling now"
      : status === "past"
        ? "Past trip"
        : d === 0
          ? "Leaving today!"
          : `${d} ${d === 1 ? "day" : "days"} to go`

  async function onDelete() {
    if (!confirm(`Delete "${trip.title}"? This removes everything inside it.`)) return
    try {
      await deleteTrip(trip.id)
      toast.success("Trip deleted.")
      router.push("/")
      router.refresh()
    } catch {
      toast.error("Could not delete the trip.")
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <Link
        href="/"
        className="inline-flex w-fit items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> All trips
      </Link>

      <div className={cn("relative overflow-hidden rounded-3xl p-6 text-white shadow-lg", c.bar)}>
        <div className="relative flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="inline-flex w-fit items-center rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide backdrop-blur">
              {countdown}
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight text-balance">{trip.title}</h1>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-white/85">
              {trip.destination && (
                <span className="flex items-center gap-1">
                  <MapPin className="size-4" /> {trip.destination}
                </span>
              )}
              <span>{formatRange(trip.startDate, trip.endDate)}</span>
              <span>· {length} {length === 1 ? "day" : "days"}</span>
            </p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger className="rounded-full bg-white/20 p-2 outline-none backdrop-blur hover:bg-white/30 focus-visible:ring-2 focus-visible:ring-white">
              <MoreVertical className="size-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setEditOpen(true)}>
                <Pencil className="size-4" /> Edit trip
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={onDelete}>
                <Trash2 className="size-4" /> Delete trip
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {trip.description && (
          <p className="relative mt-4 max-w-xl text-sm text-white/90 text-pretty">{trip.description}</p>
        )}
      </div>

      <Tabs defaultValue="program" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="program">
            <CalendarRange className="size-4" />
            <span className="hidden sm:inline">Program</span>
          </TabsTrigger>
          <TabsTrigger value="reservations">
            <Ticket className="size-4" />
            <span className="hidden sm:inline">Reservations</span>
          </TabsTrigger>
          <TabsTrigger value="expenses">
            <Wallet className="size-4" />
            <span className="hidden sm:inline">Expenses</span>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="program" className="mt-5">
          <ProgramTab tripId={trip.id} startDate={trip.startDate} endDate={trip.endDate} items={program} />
        </TabsContent>
        <TabsContent value="reservations" className="mt-5">
          <ReservationsTab tripId={trip.id} reservations={reservations} />
        </TabsContent>
        <TabsContent value="expenses" className="mt-5">
          <ExpensesTab tripId={trip.id} expenses={expenses} reservations={reservations} />
        </TabsContent>
      </Tabs>

      <TripFormDialog trip={trip} open={editOpen} onOpenChange={setEditOpen} />
    </div>
  )
}
