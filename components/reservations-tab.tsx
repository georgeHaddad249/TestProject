"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  createReservation,
  updateReservation,
  deleteReservation,
  type Reservation,
} from "@/app/actions/reservations"
import { formatRange, formatDate } from "@/lib/dates"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"
import {
  Plus,
  Plane,
  Hotel,
  Car,
  Ticket,
  Utensils,
  MapPin,
  Link2,
  FileText,
  CalendarClock,
  MoreVertical,
  Pencil,
  Trash2,
  Loader2,
} from "lucide-react"

const CATEGORIES = [
  { key: "flight", label: "Flight", icon: Plane },
  { key: "lodging", label: "Lodging", icon: Hotel },
  { key: "transport", label: "Transport", icon: Car },
  { key: "activity", label: "Activity", icon: Ticket },
  { key: "food", label: "Food", icon: Utensils },
  { key: "other", label: "Other", icon: MapPin },
] as const

function categoryMeta(key: string) {
  return CATEGORIES.find((c) => c.key === key) ?? CATEGORIES[CATEGORIES.length - 1]
}

export function ReservationsTab({
  tripId,
  reservations,
}: {
  tripId: number
  reservations: Reservation[]
}) {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Reservation | null>(null)

  function openNew() {
    setEditing(null)
    setOpen(true)
  }
  function openEdit(r: Reservation) {
    setEditing(r)
    setOpen(true)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {reservations.length} {reservations.length === 1 ? "reservation" : "reservations"}
        </p>
        <Button size="sm" onClick={openNew} className="rounded-full">
          <Plus className="size-4" /> Add
        </Button>
      </div>

      {reservations.length === 0 ? (
        <EmptyState onAdd={openNew} />
      ) : (
        <ul className="flex flex-col gap-3">
          {reservations.map((r) => (
            <ReservationRow key={r.id} reservation={r} tripId={tripId} onEdit={() => openEdit(r)} />
          ))}
        </ul>
      )}

      <ReservationDialog tripId={tripId} reservation={editing} open={open} onOpenChange={setOpen} />
    </div>
  )
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card/50 px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
        <Ticket className="size-6" />
      </span>
      <p className="text-sm text-muted-foreground text-pretty">
        No reservations yet. Add flights, hotels, tickets and their docs here.
      </p>
      <Button size="sm" variant="outline" onClick={onAdd} className="rounded-full">
        <Plus className="size-4" /> Add reservation
      </Button>
    </div>
  )
}

function ReservationRow({
  reservation: r,
  tripId,
  onEdit,
}: {
  reservation: Reservation
  tripId: number
  onEdit: () => void
}) {
  const router = useRouter()
  const meta = categoryMeta(r.category)
  const Icon = meta.icon

  async function onDelete() {
    if (!confirm(`Delete "${r.title}"?`)) return
    try {
      await deleteReservation(r.id, tripId)
      toast.success("Reservation deleted.")
      router.refresh()
    } catch {
      toast.error("Could not delete.")
    }
  }

  const dateText = r.startDate
    ? r.endDate && r.endDate !== r.startDate
      ? formatRange(r.startDate, r.endDate)
      : formatDate(r.startDate)
    : null

  return (
    <li className="flex gap-3 rounded-2xl border bg-card p-4 shadow-sm">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h4 className="truncate font-semibold leading-tight">{r.title}</h4>
            <Badge variant="secondary" className="mt-1 capitalize">
              {meta.label}
            </Badge>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger className="rounded-full p-1.5 text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
              <MoreVertical className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>
                <Pencil className="size-4" /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={onDelete}>
                <Trash2 className="size-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {dateText && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarClock className="size-4 shrink-0" /> {dateText}
          </p>
        )}
        {r.notes && <p className="mt-1 text-sm text-muted-foreground text-pretty">{r.notes}</p>}

        {(r.url || r.docUrl) && (
          <div className="mt-3 flex flex-wrap gap-2">
            {r.url && (
              <a
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground hover:bg-secondary/70"
              >
                <Link2 className="size-3.5" /> Link
              </a>
            )}
            {r.docUrl && (
              <a
                href={r.docUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground hover:bg-secondary/70"
              >
                <FileText className="size-3.5" /> Document
              </a>
            )}
          </div>
        )}
      </div>
    </li>
  )
}

function ReservationDialog({
  tripId,
  reservation,
  open,
  onOpenChange,
}: {
  tripId: number
  reservation: Reservation | null
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [category, setCategory] = useState(reservation?.category ?? "flight")

  // keep category in sync when opening for a different reservation
  const [lastId, setLastId] = useState<number | null>(null)
  if (open && reservation && reservation.id !== lastId) {
    setLastId(reservation.id)
    setCategory(reservation.category)
  }
  if (open && !reservation && lastId !== null) {
    setLastId(null)
    setCategory("flight")
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const input = {
      tripId,
      title: String(form.get("title") || "").trim(),
      category,
      notes: String(form.get("notes") || "").trim(),
      url: String(form.get("url") || "").trim(),
      docUrl: String(form.get("docUrl") || "").trim(),
      startDate: String(form.get("startDate") || ""),
      endDate: String(form.get("endDate") || ""),
    }
    if (!input.title) {
      toast.error("Give the reservation a title.")
      return
    }
    if (input.endDate && input.startDate && input.endDate < input.startDate) {
      toast.error("End date can't be before the start date.")
      return
    }
    setLoading(true)
    try {
      if (reservation) {
        await updateReservation(reservation.id, input)
        toast.success("Reservation updated.")
      } else {
        await createReservation(input)
        toast.success("Reservation added.")
      }
      onOpenChange(false)
      router.refresh()
    } catch {
      toast.error("Something went wrong.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {reservation ? "Edit reservation" : "New reservation"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="rtitle">Title</Label>
            <Input id="rtitle" name="title" defaultValue={reservation?.title} placeholder="Flight TLV → FCO" required />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c.key} value={c.key}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="rstart">Date {"(from)"}</Label>
              <Input id="rstart" name="startDate" type="date" defaultValue={reservation?.startDate ?? ""} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="rend">Until {"(optional)"}</Label>
              <Input id="rend" name="endDate" type="date" defaultValue={reservation?.endDate ?? ""} />
            </div>
          </div>
          <p className="-mt-2 text-xs text-muted-foreground">
            Set an &quot;until&quot; date for reservations that span a period (like a hotel stay).
          </p>
          <div className="flex flex-col gap-2">
            <Label htmlFor="rurl">Link {"(optional)"}</Label>
            <Input id="rurl" name="url" type="url" defaultValue={reservation?.url ?? ""} placeholder="https://..." />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="rdoc">Document URL {"(optional)"}</Label>
            <Input
              id="rdoc"
              name="docUrl"
              type="url"
              defaultValue={reservation?.docUrl ?? ""}
              placeholder="Link to ticket / PDF"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="rnotes">Notes {"(optional)"}</Label>
            <Textarea id="rnotes" name="notes" defaultValue={reservation?.notes ?? ""} rows={2} />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={loading} className="w-full sm:w-auto">
              {loading && <Loader2 className="size-4 animate-spin" />}
              {reservation ? "Save" : "Add reservation"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
