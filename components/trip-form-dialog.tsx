"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createTrip, updateTrip, type Trip } from "@/app/actions/trips"
import { TRIP_COLORS, TRIP_COLOR_KEYS } from "@/lib/trip-colors"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

export function TripFormDialog({
  trip,
  open,
  onOpenChange,
}: {
  trip?: Trip
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [color, setColor] = useState(trip?.color ?? "sky")

  const editing = Boolean(trip)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const input = {
      title: String(form.get("title") || "").trim(),
      destination: String(form.get("destination") || "").trim(),
      description: String(form.get("description") || "").trim(),
      startDate: String(form.get("startDate") || ""),
      endDate: String(form.get("endDate") || ""),
      color,
    }
    if (!input.title || !input.startDate || !input.endDate) {
      toast.error("Title and both dates are required.")
      return
    }
    if (input.endDate < input.startDate) {
      toast.error("End date can't be before the start date.")
      return
    }
    setLoading(true)
    try {
      if (editing && trip) {
        await updateTrip(trip.id, input)
        toast.success("Trip updated.")
      } else {
        await createTrip(input)
        toast.success("Trip added!")
      }
      onOpenChange(false)
      router.refresh()
    } catch {
      toast.error("Something went wrong. Try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">{editing ? "Edit trip" : "New trip"}</DialogTitle>
          <DialogDescription>
            {editing ? "Update the details of this trip." : "Where are you headed next?"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" defaultValue={trip?.title} placeholder="Weekend in Rome" required />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="destination">Destination</Label>
            <Input
              id="destination"
              name="destination"
              defaultValue={trip?.destination ?? ""}
              placeholder="Rome, Italy"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="startDate">Start date</Label>
              <Input id="startDate" name="startDate" type="date" defaultValue={trip?.startDate} required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="endDate">End date</Label>
              <Input id="endDate" name="endDate" type="date" defaultValue={trip?.endDate} required />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="description">Notes</Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={trip?.description ?? ""}
              placeholder="Anniversary getaway, mostly wandering and eating."
              rows={3}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Color</Label>
            <div className="flex flex-wrap gap-2">
              {TRIP_COLOR_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-label={TRIP_COLORS[key].label}
                  onClick={() => setColor(key)}
                  className={cn(
                    "size-8 rounded-full ring-2 ring-offset-2 ring-offset-background transition",
                    TRIP_COLORS[key].dot,
                    color === key ? TRIP_COLORS[key].ring : "ring-transparent",
                  )}
                />
              ))}
            </div>
          </div>
          <DialogFooter className="mt-2">
            <Button type="submit" disabled={loading} className="w-full sm:w-auto">
              {loading && <Loader2 className="size-4 animate-spin" />}
              {editing ? "Save changes" : "Add trip"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
