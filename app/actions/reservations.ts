"use server"

import { db } from "@/lib/db"
import { reservations } from "@/lib/db/schema"
import { getUserId } from "@/lib/session"
import { and, asc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export type Reservation = typeof reservations.$inferSelect

export async function getReservations(tripId: number) {
  const userId = await getUserId()
  return db
    .select()
    .from(reservations)
    .where(and(eq(reservations.tripId, tripId), eq(reservations.userId, userId)))
    .orderBy(asc(reservations.startDate), asc(reservations.createdAt))
}

export type ReservationInput = {
  tripId: number
  title: string
  category: string
  notes?: string
  url?: string
  docUrl?: string
  startDate?: string
  endDate?: string
}

function clean(input: ReservationInput) {
  return {
    title: input.title,
    category: input.category,
    notes: input.notes || null,
    url: input.url || null,
    docUrl: input.docUrl || null,
    startDate: input.startDate || null,
    endDate: input.endDate || null,
  }
}

export async function createReservation(input: ReservationInput) {
  const userId = await getUserId()
  await db.insert(reservations).values({ userId, tripId: input.tripId, ...clean(input) })
  revalidatePath(`/trips/${input.tripId}`)
  revalidatePath("/calendar")
}

export async function updateReservation(id: number, input: ReservationInput) {
  const userId = await getUserId()
  await db
    .update(reservations)
    .set(clean(input))
    .where(and(eq(reservations.id, id), eq(reservations.userId, userId)))
  revalidatePath(`/trips/${input.tripId}`)
  revalidatePath("/calendar")
}

export async function deleteReservation(id: number, tripId: number) {
  const userId = await getUserId()
  await db.delete(reservations).where(and(eq(reservations.id, id), eq(reservations.userId, userId)))
  revalidatePath(`/trips/${tripId}`)
  revalidatePath("/calendar")
}
