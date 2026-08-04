import { redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { getTrips } from "@/app/actions/trips"
import { getAllProgramItems } from "@/app/actions/calendar"
import { AppShell } from "@/components/app-shell"
import { CalendarView } from "@/components/calendar-view"

export default async function CalendarPage() {
  const session = await getSession()
  if (!session?.user) redirect("/sign-in")

  const [trips, program] = await Promise.all([getTrips(), getAllProgramItems()])

  return (
    <AppShell email={session.user.email}>
      <CalendarView trips={trips} program={program} />
    </AppShell>
  )
}
