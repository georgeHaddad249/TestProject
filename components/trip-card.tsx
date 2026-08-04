"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { deleteTrip, type Trip } from "@/app/actions/trips"
import { TripFormDialog } from "@/components/trip-form-dialog"
import { tripColor } from "@/lib/trip-colors"
import { daysUntil, formatRange, tripLengthDays, tripStatus } from "@/lib/dates"
import { cn } from "@/lib/utils"
import { MapPin, MoreVertical, Pencil, Trash2, ArrowRight } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"

function countdownLabel(trip: Trip) {
  const status = tripStatus(trip.startDate, trip.endDate)
  if (status === "ongoing") return { big: "Now", small: "Traveling" }
  if (status === "past") return { big: "Done", small: "Memories" }
  const d = daysUntil(trip.startDate)
  if (d === 0) return { big: "Today", small: "Departure!" }
  if (d === 1) return { big: "1", small: "day to go" }
  return { big: String(d), small: "days to go" }
}

export function TripCard({ trip }: { trip: Trip }) {
  const router = useRouter()
  const [editOpen, setEditOpen] = useState(false)
  const c = tripColor(trip.color)
  const status = tripStatus(trip.startDate, trip.endDate)
  const label = countdownLabel(trip)
  const length = tripLengthDays(trip.startDate, trip.endDate)

  async function onDelete() {
    if (!confirm(`Delete "${trip.title}"? This removes its reservations, expenses and program too.`)) return
    try {
      await deleteTrip(trip.id)
      toast.success("Trip deleted.")
      router.refresh()
    } catch {
      toast.error("Could not delete the trip.")
    }
  }

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:shadow-md">
      <div className={cn("h-1.5 w-full", c.bar)} />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="mb-1 flex items-center gap-2">
              <span className={cn("inline-block size-2.5 rounded-full", c.dot)} />
              <span
                className={cn(
                  "text-xs font-semibold uppercase tracking-wide",
                  status === "ongoing" ? c.text : "text-muted-foreground",
                )}
              >
                {status === "ongoing" ? "Traveling now" : status === "past" ? "Past trip" : "Upcoming"}
              </span>
            </div>
            <h3 className="truncate font-display text-lg font-bold leading-tight">{trip.title}</h3>
            {trip.destination && (
              <p className="mt-0.5 flex items-center gap-1 truncate text-sm text-muted-foreground">
                <MapPin className="size-3.5 shrink-0" /> {trip.destination}
              </p>
            )}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger className="rounded-full p-1.5 text-muted-foreground opacity-70 outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
              <MoreVertical className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setEditOpen(true)}>
                <Pencil className="size-4" /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={onDelete}>
                <Trash2 className="size-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-1">
              <span className={cn("font-display text-4xl font-extrabold leading-none tracking-tight", c.text)}>
                {label.big}
              </span>
            </div>
            <span className="text-xs text-muted-foreground">{label.small}</span>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium">{formatRange(trip.startDate, trip.endDate)}</p>
            <p className="text-xs text-muted-foreground">
              {length} {length === 1 ? "day" : "days"}
            </p>
          </div>
        </div>

        <Link
          href={`/trips/${trip.id}`}
          className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
        >
          Open trip <ArrowRight className="size-4" />
        </Link>
      </div>

      <TripFormDialog trip={trip} open={editOpen} onOpenChange={setEditOpen} />
    </div>
  )
}
