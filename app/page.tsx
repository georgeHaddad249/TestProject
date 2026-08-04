import { redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { getTrips } from "@/app/actions/trips"
import { AppShell } from "@/components/app-shell"
import { Dashboard } from "@/components/dashboard"

export default async function HomePage() {
  const session = await getSession()
  if (!session?.user) redirect("/sign-in")

  const trips = await getTrips()

  return (
    <AppShell email={session.user.email}>
      <Dashboard trips={trips} />
    </AppShell>
  )
}
