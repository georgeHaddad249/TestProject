"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import {
  createExpense,
  updateExpense,
  deleteExpense,
  type Expense,
} from "@/app/actions/expenses"
import { type Reservation } from "@/app/actions/reservations"
import { formatDate, formatShekel } from "@/lib/dates"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
  Wallet,
  ExternalLink,
  Ticket,
  MoreVertical,
  Pencil,
  Trash2,
  Loader2,
  CalendarClock,
} from "lucide-react"

const NONE = "none"

export function ExpensesTab({
  tripId,
  expenses,
  reservations,
}: {
  tripId: number
  expenses: Expense[]
  reservations: Reservation[]
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Expense | null>(null)

  const total = useMemo(
    () => expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [expenses],
  )
  const resById = useMemo(() => {
    const m = new Map<number, Reservation>()
    reservations.forEach((r) => m.set(r.id, r))
    return m
  }, [reservations])

  function openNew() {
    setEditing(null)
    setOpen(true)
  }
  function openEdit(e: Expense) {
    setEditing(e)
    setOpen(true)
  }

  async function onDelete(e: Expense) {
    if (!confirm(`Delete "${e.title}"?`)) return
    try {
      await deleteExpense(e.id, tripId)
      toast.success("Expense deleted.")
      router.refresh()
    } catch {
      toast.error("Could not delete.")
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between rounded-2xl border bg-card p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Wallet className="size-5" />
          </span>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Total spent</p>
            <p className="font-display text-2xl font-extrabold tracking-tight">{formatShekel(total)}</p>
          </div>
        </div>
        <Button size="sm" onClick={openNew} className="rounded-full">
          <Plus className="size-4" /> Add
        </Button>
      </div>

      {expenses.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card/50 px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
            <Wallet className="size-6" />
          </span>
          <p className="text-sm text-muted-foreground text-pretty">
            Track what you spend. Optionally tie an expense to a reservation or a card link.
          </p>
          <Button size="sm" variant="outline" onClick={openNew} className="rounded-full">
            <Plus className="size-4" /> Add expense
          </Button>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {expenses.map((e) => {
            const res = e.reservationId ? resById.get(e.reservationId) : null
            return (
              <li key={e.id} className="flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-sm">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="truncate font-semibold leading-tight">{e.title}</h4>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    {e.spentDate && (
                      <span className="flex items-center gap-1">
                        <CalendarClock className="size-3.5" /> {formatDate(e.spentDate)}
                      </span>
                    )}
                    {res && (
                      <Badge variant="secondary" className="gap-1">
                        <Ticket className="size-3" /> {res.title}
                      </Badge>
                    )}
                    {e.externalUrl && (
                      <a
                        href={e.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                      >
                        <ExternalLink className="size-3.5" /> Card link
                      </a>
                    )}
                  </div>
                </div>
                <span className="font-display text-lg font-bold tabular-nums">{formatShekel(e.amount)}</span>
                <DropdownMenu>
                  <DropdownMenuTrigger className="rounded-full p-1.5 text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                    <MoreVertical className="size-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => openEdit(e)}>
                      <Pencil className="size-4" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem variant="destructive" onClick={() => onDelete(e)}>
                      <Trash2 className="size-4" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            )
          })}
        </ul>
      )}

      <ExpenseDialog
        tripId={tripId}
        expense={editing}
        reservations={reservations}
        open={open}
        onOpenChange={setOpen}
      />
    </div>
  )
}

function ExpenseDialog({
  tripId,
  expense,
  reservations,
  open,
  onOpenChange,
}: {
  tripId: number
  expense: Expense | null
  reservations: Reservation[]
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [reservationId, setReservationId] = useState<string>(
    expense?.reservationId ? String(expense.reservationId) : NONE,
  )

  const [lastKey, setLastKey] = useState<string | null>(null)
  const currentKey = expense ? `e${expense.id}` : "new"
  if (open && currentKey !== lastKey) {
    setLastKey(currentKey)
    setReservationId(expense?.reservationId ? String(expense.reservationId) : NONE)
  }

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    const form = new FormData(ev.currentTarget)
    const amount = Number(form.get("amount"))
    const input = {
      tripId,
      title: String(form.get("title") || "").trim(),
      amount,
      reservationId: reservationId === NONE ? null : Number(reservationId),
      externalUrl: String(form.get("externalUrl") || "").trim(),
      spentDate: String(form.get("spentDate") || ""),
    }
    if (!input.title) {
      toast.error("Give the expense a title.")
      return
    }
    if (!Number.isFinite(amount) || amount < 0) {
      toast.error("Enter a valid amount.")
      return
    }
    setLoading(true)
    try {
      if (expense) {
        await updateExpense(expense.id, input)
        toast.success("Expense updated.")
      } else {
        await createExpense(input)
        toast.success("Expense added.")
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
          <DialogTitle className="font-display text-xl">{expense ? "Edit expense" : "New expense"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="etitle">Title</Label>
            <Input id="etitle" name="title" defaultValue={expense?.title} placeholder="Hotel deposit" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="eamount">Amount {"(₪)"}</Label>
              <Input
                id="eamount"
                name="amount"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                defaultValue={expense ? String(expense.amount) : ""}
                placeholder="0"
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="edate">Date {"(optional)"}</Label>
              <Input id="edate" name="spentDate" type="date" defaultValue={expense?.spentDate ?? ""} />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label>Reservation {"(optional)"}</Label>
            <Select value={reservationId} onValueChange={setReservationId}>
              <SelectTrigger>
                <SelectValue placeholder="None" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>None</SelectItem>
                {reservations.map((r) => (
                  <SelectItem key={r.id} value={String(r.id)}>
                    {r.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="eurl">External URL {"(optional)"}</Label>
            <Input
              id="eurl"
              name="externalUrl"
              type="url"
              defaultValue={expense?.externalUrl ?? ""}
              placeholder="Link to the card / receipt"
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={loading} className="w-full sm:w-auto">
              {loading && <Loader2 className="size-4 animate-spin" />}
              {expense ? "Save" : "Add expense"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
