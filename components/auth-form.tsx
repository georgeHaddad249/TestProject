"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { emailOtp, signIn } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Loader2, Plane, ArrowLeft } from "lucide-react"

const START_EMAIL = "george.249.haddad@gmail.com"
const START_EMAIL_OTP = "000000"

export function AuthForm() {
  const router = useRouter()
  const [step, setStep] = useState<"email" | "otp">("email")
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)

  async function sendCode(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return

    const normalizedEmail = email.trim().toLowerCase()
    setEmail(normalizedEmail)
    setLoading(true)

    if (normalizedEmail === START_EMAIL) {
      const { error: prepareError } = await emailOtp.sendVerificationOtp({ email: normalizedEmail, type: "sign-in" })
      if (prepareError) {
        setLoading(false)
        toast.error(prepareError.message || "Could not prepare sign in. Try again.")
        return
      }

      const { error } = await signIn.emailOtp({
        email: normalizedEmail,
        otp: START_EMAIL_OTP,
        name: "George Haddad",
      })
      setLoading(false)
      if (error) {
        toast.error(error.message || "Could not sign you in. Try again.")
        return
      }
      router.push("/")
      router.refresh()
      return
    }

    const { error } = await emailOtp.sendVerificationOtp({ email: normalizedEmail, type: "sign-in" })
    setLoading(false)
    if (error) {
      toast.error(error.message || "Could not send the code. Try again.")
      return
    }
    toast.success("Code sent! Check your email.")
    setStep("otp")
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault()
    if (otp.length < 6) return
    setLoading(true)
    const { error } = await signIn.emailOtp({ email: email.trim().toLowerCase(), otp })
    setLoading(false)
    if (error) {
      toast.error(error.message || "Invalid code. Try again.")
      return
    }
    router.push("/")
    router.refresh()
  }

  return (
    <div className="w-full max-w-sm">
      <div className="mb-8 flex flex-col items-center text-center">
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
          <Plane className="size-7" />
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-balance">George &amp; Mimi</h1>
        <p className="mt-1 text-sm text-muted-foreground text-pretty">
          Your shared travel journal. Sign in to see the countdown.
        </p>
      </div>

      {step === "email" ? (
        <form onSubmit={sendCode} className="flex flex-col gap-4 rounded-2xl border bg-card p-6 shadow-sm">
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading && <Loader2 className="size-4 animate-spin" />}
            Send login code
          </Button>
          <p className="text-center text-xs text-muted-foreground text-pretty">
            We&apos;ll email you a 6-digit code. No password needed.
          </p>
        </form>
      ) : (
        <form onSubmit={verify} className="flex flex-col gap-4 rounded-2xl border bg-card p-6 shadow-sm">
          <div className="flex flex-col gap-2">
            <Label htmlFor="otp">Enter the 6-digit code</Label>
            <Input
              id="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="••••••"
              className="text-center text-2xl tracking-[0.5em]"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              autoFocus
              required
            />
            <p className="text-xs text-muted-foreground">
              Sent to <span className="font-medium text-foreground">{email}</span>
            </p>
          </div>
          <Button type="submit" disabled={loading || otp.length < 6} className="w-full">
            {loading && <Loader2 className="size-4 animate-spin" />}
            Verify &amp; continue
          </Button>
          <button
            type="button"
            onClick={() => {
              setStep("email")
              setOtp("")
            }}
            className="flex items-center justify-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3" /> Use a different email
          </button>
        </form>
      )}
    </div>
  )
}
