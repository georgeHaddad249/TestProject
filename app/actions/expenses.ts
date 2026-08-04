"use server"

import { db } from "@/lib/db"
import { expenses } from "@/lib/db/schema"
import { getUserId } from "@/lib/session"
import { and, asc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export type Expense = typeof expenses.$inferSelect

export async function getExpenses(tripId: number) {
  const userId = await getUserId()
  return db
    .select()
    .from(expenses)
    .where(and(eq(expenses.tripId, tripId), eq(expenses.userId, userId)))
    .orderBy(asc(expenses.spentDate), asc(expenses.createdAt))
}

export type ExpenseInput = {
  tripId: number
  title: string
  amount: number
  reservationId?: number | null
  externalUrl?: string
  spentDate?: string
}

function clean(input: ExpenseInput) {
  return {
    title: input.title,
    amount: String(Number.isFinite(input.amount) ? input.amount : 0),
    reservationId: input.reservationId ?? null,
    externalUrl: input.externalUrl || null,
    spentDate: input.spentDate || null,
  }
}

export async function createExpense(input: ExpenseInput) {
  const userId = await getUserId()
  await db.insert(expenses).values({ userId, tripId: input.tripId, currency: "ILS", ...clean(input) })
  revalidatePath(`/trips/${input.tripId}`)
}

export async function updateExpense(id: number, input: ExpenseInput) {
  const userId = await getUserId()
  await db
    .update(expenses)
    .set(clean(input))
    .where(and(eq(expenses.id, id), eq(expenses.userId, userId)))
  revalidatePath(`/trips/${input.tripId}`)
}

export async function deleteExpense(id: number, tripId: number) {
  const userId = await getUserId()
  await db.delete(expenses).where(and(eq(expenses.id, id), eq(expenses.userId, userId)))
  revalidatePath(`/trips/${tripId}`)
}
