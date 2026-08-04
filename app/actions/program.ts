"use server"

import { db } from "@/lib/db"
import { programItems } from "@/lib/db/schema"
import { getUserId } from "@/lib/session"
import { and, asc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export type ProgramItem = typeof programItems.$inferSelect

export async function getProgramItems(tripId: number) {
  const userId = await getUserId()
  return db
    .select()
    .from(programItems)
    .where(and(eq(programItems.tripId, tripId), eq(programItems.userId, userId)))
    .orderBy(asc(programItems.day), asc(programItems.time))
}

export type ProgramInput = {
  tripId: number
  title: string
  notes?: string
  day: string
  time?: string
}

export async function createProgramItem(input: ProgramInput) {
  const userId = await getUserId()
  await db.insert(programItems).values({
    userId,
    tripId: input.tripId,
    title: input.title,
    notes: input.notes || null,
    day: input.day,
    time: input.time || null,
  })
  revalidatePath(`/trips/${input.tripId}`)
  revalidatePath("/calendar")
}

export async function updateProgramItem(id: number, input: ProgramInput) {
  const userId = await getUserId()
  await db
    .update(programItems)
    .set({
      title: input.title,
      notes: input.notes || null,
      day: input.day,
      time: input.time || null,
    })
    .where(and(eq(programItems.id, id), eq(programItems.userId, userId)))
  revalidatePath(`/trips/${input.tripId}`)
  revalidatePath("/calendar")
}

export async function deleteProgramItem(id: number, tripId: number) {
  const userId = await getUserId()
  await db.delete(programItems).where(and(eq(programItems.id, id), eq(programItems.userId, userId)))
  revalidatePath(`/trips/${tripId}`)
  revalidatePath("/calendar")
}
