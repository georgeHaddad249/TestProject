import { notFound, redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { getTrip } from "@/app/actions/trips"
import { getReservations } from "@/app/actions/reservations"
import { getExpenses } from "@/app/actions/expenses"
import { getProgramItems } from "@/app/actions/program"
import { AppShell } from "@/components/app-shell"
import { TripDetail } from "@/components/trip-detail"

export default async function TripPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session?.user) redirect("/sign-in")

  const { id } = await params
  const tripId = Number(id)
  if (!Number.isInteger(tripId)) notFound()

  const trip = await getTrip(tripId)
  if (!trip) notFound()

  const [reservations, expenses, program] = await Promise.all([
    getReservations(tripId),
    getExpenses(tripId),
    getProgramItems(tripId),
  ])

  return (
    <AppShell email={session.user.email}>
      <TripDetail trip={trip} reservations={reservations} expenses={expenses} program={program} />
    </AppShell>
  )
}
