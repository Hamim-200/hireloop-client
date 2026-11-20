import "server-only"

import { ObjectId } from "mongodb"

import { db } from "@/lib/db"
import { getStripe } from "@/lib/stripe"

const users = db.collection("user")
const payments = db.collection("payments")

/** Payments are recorded with the user id as a string (see `metadata.userId`). */
type PaymentRecord = {
  sessionId: string
  userId: string
  status: string
  payment_status: string
  amount_total: number | null
  currency: string | null
  customer_email: string | null
  payment_intent: string | null
  payment_date: Date
}

/** Flip `premium` on for a user. Returns false when the account is missing. */
export const grantPremium = async (userId: string): Promise<boolean> => {
  if (!ObjectId.isValid(userId)) return false

  const result = await users.updateOne(
    { _id: new ObjectId(userId) },
    { $set: { premium: true } }
  )
  return result.matchedCount > 0
}

/**
 * Safety net for the billing page: if a paid payment is already on record for
 * this user but the flag was never written (for example the success redirect
 * was interrupted), re-assert it. Cheap enough to run on page load.
 */
export const repairPremiumFromPayments = async (
  userId: string
): Promise<boolean> => {
  const paid = await payments.findOne({
    userId: String(userId),
    status: "complete",
    payment_status: "paid",
  })
  if (!paid) return false
  return grantPremium(String(userId))
}

export type VerificationResult = {
  success: boolean
  message?: string
  alreadyVerified?: boolean
}

/** Read the owning user id from a Checkout Session, preferring metadata. */
const ownerOf = (session: {
  metadata?: Record<string, string> | null
  client_reference_id?: string | null
}) =>
  String(session.metadata?.userId ?? session.client_reference_id ?? "").trim()

/**
 * Confirm a completed Stripe Checkout Session, record the payment once, and
 * upgrade the account.
 *
 * This runs inside the Next.js app on purpose: the same process that created
 * the session (and therefore definitely has STRIPE_SECRET_KEY) also grants
 * Pro. Doing it in a separate service meant a missing key there could take the
 * money but never unlock the plan.
 *
 * Safe to call repeatedly (page refresh, retry button, verification endpoint).
 */
export const verifyAndGrantPremium = async (
  sessionId: string,
  expectedUserId?: string
): Promise<VerificationResult> => {
  const stripe = getStripe()
  if (!stripe) {
    return {
      success: false,
      message: "Payments are not configured on this server.",
    }
  }

  let session
  try {
    session = await stripe.checkout.sessions.retrieve(sessionId)
  } catch {
    return {
      success: false,
      message: "We could not load this payment from Stripe.",
    }
  }

  if (session.status !== "complete" || session.payment_status !== "paid") {
    return { success: false, message: "This payment has not completed yet." }
  }

  const userId = ownerOf(session)
  if (!userId || !ObjectId.isValid(userId)) {
    return {
      success: false,
      message: "This payment is missing the account it belongs to.",
    }
  }

  // Never let one account activate another account's purchase.
  if (expectedUserId && String(expectedUserId) !== userId) {
    return {
      success: false,
      message: "This payment belongs to a different account.",
    }
  }

  const existing = await payments.findOne({ sessionId })

  if (!existing) {
    const record: PaymentRecord = {
      sessionId,
      userId,
      status: session.status,
      payment_status: session.payment_status,
      amount_total: session.amount_total ?? null,
      currency: session.currency ?? null,
      customer_email: session.customer_email ?? null,
      payment_intent:
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : (session.payment_intent?.id ?? null),
      payment_date: new Date(),
    }

    // `$setOnInsert` keeps a concurrent verification from overwriting the
    // original record.
    await payments.updateOne(
      { sessionId },
      { $setOnInsert: record },
      { upsert: true }
    )
  }

  const granted = await grantPremium(userId)
  if (!granted) {
    return {
      success: false,
      message: "The payment was received, but the account could not be found.",
    }
  }

  return { success: true, alreadyVerified: Boolean(existing) }
}
