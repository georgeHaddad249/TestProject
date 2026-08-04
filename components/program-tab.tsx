"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import {
  createProgramItem,
  updateProgramItem,
  deleteProgramItem,
  type ProgramItem,
} from "@/app/actions/program"
import { formatDate, parseISO, toISO, daysBetween } from "@/lib/dates"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
import { Plus, Clock, MoreVertical, Pencil, Trash2, Loader2, CalendarRange } from "lucide-react"

function buildDays(startISO: string, endISO: string): string[] {
  const len = daysBetween(startISO, endISO) + 1
  const start = parseISO(startISO)
  const out: string[] = []
  for (let i = 0; i < len; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    out.push(toISO(d))
  }
  return out
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

export function ProgramTab({
  tripId,
  startDate,
  endDate,
  items,
}: {
  tripId: number
  startDate: string
  endDate: string
  items: ProgramItem[]
}) {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<ProgramItem | null>(null)
  const [presetDay, setPresetDay] = useState<string>(startDate)

  const days = useMemo(() => buildDays(startDate, endDate), [startDate, endDate])
  const byDay = useMemo(() => {
    const m = new Map<string, ProgramItem[]>()
    items.forEach((it) => {
      const arr = m.get(it.day) ?? []
      arr.push(it)
      m.set(it.day, arr)
    })
    return m
  }, [items])

  function openNew(day: string) {
    setEditing(null)
    setPresetDay(day)
    setOpen(true)
  }
  function openEdit(it: ProgramItem) {
    setEditing(it)
    setPresetDay(it.day)
    setOpen(true)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4">
        {days.map((day, i) => {
          const dayItems = (byDay.get(day) ?? []).sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""))
          const d = parseISO(day)
          return (
            <div key={day} className="rounded-2xl border bg-card shadow-sm">
              <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex size-11 flex-col items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                    <span className="text-[10px] font-semibold uppercase leading-none">{WEEKDAYS[d.getDay()]}</span>
                    <span className="font-display text-lg font-bold leading-none">{d.getDate()}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Day {i + 1}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(day)}</p>
                  </div>
                </div>
                <Button size="sm" variant="ghost" onClick={() => openNew(day)} className="rounded-full">
                  <Plus className="size-4" />
                </Button>
              </div>
              {dayItems.length === 0 ? (
                <p className="px-4 py-4 text-sm text-muted-foreground">Nothing planned yet.</p>
              ) : (
                <ul className="divide-y">
                  {dayItems.map((it) => (
                    <li key={it.id} className="flex items-start gap-3 px-4 py-3">
                      <span className="mt-0.5 inline-flex min-w-14 items-center gap-1 text-xs font-semibold text-primary">
                        {it.time ? (
                          <>
                            <Clock className="size-3.5" /> {it.time}
                          </>
                        ) : (
                          <span className="text-muted-foreground">All day</span>
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium leading-tight">{it.title}</p>
                        {it.notes && <p className="mt-0.5 text-sm text-muted-foreground text-pretty">{it.notes}</p>}
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger className="rounded-full p-1 text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                          <MoreVertical className="size-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openEdit(it)}>
                            <Pencil className="size-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={async () => {
                              await deleteProgramItem(it.id, tripId)
                              toast.success("Removed from program.")
                            }}
                          >
                            <Trash2 className="size-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>

      <ProgramDialog
        tripId={tripId}
        item={editing}
        days={days}
        presetDay={presetDay}
        open={open}
        onOpenChange={setOpen}
      />
    </div>
  )
}

function ProgramDialog({
  tripId,
  item,
  days,
  presetDay,
  open,
  onOpenChange,
}: {
  tripId: number
  item: ProgramItem | null
  days: string[]
  presetDay: string
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [day, setDay] = useState(presetDay)

  const [lastKey, setLastKey] = useState<string | null>(null)
  const currentKey = item ? `i${item.id}` : `new-${presetDay}`
  if (open && currentKey !== lastKey) {
    setLastKey(currentKey)
    setDay(item?.day ?? presetDay)
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const input = {
      tripId,
      title: String(form.get("title") || "").trim(),
      notes: String(form.get("notes") || "").trim(),
      day,
      time: String(form.get("time") || ""),
    }
    if (!input.title) {
      toast.error("Add a title for this activity.")
      return
    }
    setLoading(true)
    try {
      if (item) {
        await updateProgramItem(item.id, input)
        toast.success("Program updated.")
      } else {
        await createProgramItem(input)
        toast.success("Added to program.")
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
          <DialogTitle className="font-display text-xl">{item ? "Edit activity" : "New activity"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="ptitle">Activity</Label>
            <Input id="ptitle" name="title" defaultValue={item?.title} placeholder="Colosseum tour" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label>Day</Label>
              <Select value={day} onValueChange={setDay}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {days.map((d, i) => (
                    <SelectItem key={d} value={d}>
                      Day {i + 1} · {formatDate(d, { year: false })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="ptime">Time {"(optional)"}</Label>
              <Input id="ptime" name="time" type="time" defaultValue={item?.time ?? ""} />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="pnotes">Notes {"(optional)"}</Label>
            <Textarea id="pnotes" name="notes" defaultValue={item?.notes ?? ""} rows={2} />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={loading} className="w-full sm:w-auto">
              {loading && <Loader2 className="size-4 animate-spin" />}
              {item ? "Save" : "Add"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
