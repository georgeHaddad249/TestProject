"use server"

import { db } from "@/lib/db"
import { programItems } from "@/lib/db/schema"
import { getUserId } from "@/lib/session"
import { asc, eq } from "drizzle-orm"

export async function getAllProgramItems() {
  const userId = await getUserId()
  return db
    .select()
    .from(programItems)
    .where(eq(programItems.userId, userId))
    .orderBy(asc(programItems.day), asc(programItems.time))
}
