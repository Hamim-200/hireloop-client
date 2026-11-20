import { headers } from "next/headers"
import { NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { verifyAndGrantPremium } from "@/lib/premium"

/**
 * Retry endpoint for the checkout success page: re-verifies a completed
 * Stripe Checkout Session and activates Pro. Requires a signed-in session and
 * only ever upgrades the signed-in user's own payment.
 */
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) {
    return NextResponse.json(
      { success: false, message: "Sign in to verify this payment." },
      { status: 401 }
    )
  }

  const body = await request.json().catch(() => null)
  const sessionId =
    typeof body?.sessionId === "string" ? body.sessionId.trim() : ""

  if (!sessionId) {
    return NextResponse.json(
      { success: false, message: "Missing checkout session id." },
      { status: 400 }
    )
  }

  const result = await verifyAndGrantPremium(sessionId, session.user.id)
  return NextResponse.json(result, { status: result.success ? 200 : 400 })
}
