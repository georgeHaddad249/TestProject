"use server"

import { db } from "@/lib/db"
import { trips, reservations, expenses, programItems } from "@/lib/db/schema"
import { getUserId } from "@/lib/session"
import { and, asc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export type Trip = typeof trips.$inferSelect

export async function getTrips() {
  const userId = await getUserId()
  return db
    .select()
    .from(trips)
    .where(eq(trips.userId, userId))
    .orderBy(asc(trips.startDate))
}

export async function getTrip(id: number) {
  const userId = await getUserId()
  const [trip] = await db
    .select()
    .from(trips)
    .where(and(eq(trips.id, id), eq(trips.userId, userId)))
  return trip ?? null
}

export type TripInput = {
  title: string
  description?: string
  destination?: string
  startDate: string
  endDate: string
  color: string
}

export async function createTrip(input: TripInput) {
  const userId = await getUserId()
  const [row] = await db
    .insert(trips)
    .values({
      userId,
      title: input.title,
      description: input.description || null,
      destination: input.destination || null,
      startDate: input.startDate,
      endDate: input.endDate,
      color: input.color,
    })
    .returning()
  revalidatePath("/")
  revalidatePath("/calendar")
  return row
}

export async function updateTrip(id: number, input: TripInput) {
  const userId = await getUserId()
  await db
    .update(trips)
    .set({
      title: input.title,
      description: input.description || null,
      destination: input.destination || null,
      startDate: input.startDate,
      endDate: input.endDate,
      color: input.color,
    })
    .where(and(eq(trips.id, id), eq(trips.userId, userId)))
  revalidatePath("/")
  revalidatePath("/calendar")
  revalidatePath(`/trips/${id}`)
}

export async function deleteTrip(id: number) {
  const userId = await getUserId()
  await db.delete(reservations).where(and(eq(reservations.tripId, id), eq(reservations.userId, userId)))
  await db.delete(expenses).where(and(eq(expenses.tripId, id), eq(expenses.userId, userId)))
  await db.delete(programItems).where(and(eq(programItems.tripId, id), eq(programItems.userId, userId)))
  await db.delete(trips).where(and(eq(trips.id, id), eq(trips.userId, userId)))
  revalidatePath("/")
  revalidatePath("/calendar")
}
