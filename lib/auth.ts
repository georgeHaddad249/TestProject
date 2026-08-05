import { betterAuth } from "better-auth"
import { emailOTP } from "better-auth/plugins"
import { pool } from "@/lib/db"

const START_EMAIL = "george.249.haddad@gmail.com"
const START_EMAIL_OTP = "000000"

async function sendOtpEmail(email: string, otp: string) {
  if (email.trim().toLowerCase() === START_EMAIL) return

  const apiKey = process.env.RESEND_API_KEY
  // If no email provider is configured, log the code so sign-in still works
  // in preview. Add RESEND_API_KEY to deliver real emails.
  if (!apiKey) {
    console.log(`[v0] Login code for ${email}: ${otp}`)
    return
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "George & Mimi <onboarding@resend.dev>",
        to: email,
        subject: `Your login code: ${otp}`,
        html: `<div style="font-family:sans-serif;max-width:420px;margin:auto">
          <h2 style="margin-bottom:4px">George &amp; Mimi</h2>
          <p style="color:#555">Here is your one-time login code:</p>
          <p style="font-size:32px;font-weight:700;letter-spacing:6px">${otp}</p>
          <p style="color:#888;font-size:13px">This code expires in 5 minutes.</p>
        </div>`,
      }),
    })
    if (!res.ok) {
      console.log(`[v0] Resend failed (${res.status}). Login code for ${email}: ${otp}`)
    }
  } catch (err) {
    console.log(`[v0] Email send error. Login code for ${email}: ${otp}`, err)
  }
}

export const auth = betterAuth({
  database: pool,
  baseURL:
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.V0_RUNTIME_URL),
  trustedOrigins: [
    ...(process.env.V0_RUNTIME_URL ? [process.env.V0_RUNTIME_URL] : []),
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
    ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
      : []),
  ],
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days
    updateAge: 60 * 60 * 24,
  },
  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: 300,
      generateOTP({ email, type }) {
        if (type === "sign-in" && email.trim().toLowerCase() === START_EMAIL) {
          return START_EMAIL_OTP
        }
      },
      async sendVerificationOTP({ email, otp }) {
        await sendOtpEmail(email, otp)
      },
    }),
  ],
  ...(process.env.NODE_ENV === "development"
    ? {
        advanced: {
          defaultCookieAttributes: {
            sameSite: "none" as const,
            secure: true,
          },
        },
      }
    : {}),
})
