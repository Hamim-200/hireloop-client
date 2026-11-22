import "server-only"

import { ObjectId } from "mongodb"

import { db } from "@/lib/db"

type PaymentDoc = {
  sessionId?: string
  userId?: string
  customer_email?: string | null
  amount_total?: number | null
  currency?: string | null
  status?: string
  payment_status?: string
  payment_date?: Date | string
}

type PaymentUserDoc = {
  _id: ObjectId
  email?: string
}

export type PaymentRow = {
  sessionId: string
  email: string
  /** Smallest currency unit (cents), as stored by Stripe. */
  amountTotal: number | null
  currency: string | null
  status: string
  paymentStatus: string
  paymentDate: string | null
}

/** All verified Stripe payments, newest first, for the admin Payments page. */
export const getPayments = async (): Promise<PaymentRow[]> => {
  const docs = await db
    .collection<PaymentDoc>("payments")
    .find({})
    .sort({ payment_date: -1 })
    .toArray()

  const userIds = docs
    .map((payment) => payment.userId)
    .filter(
      (id): id is string => typeof id === "string" && ObjectId.isValid(id)
    )

  const users = userIds.length
    ? await db
        .collection<PaymentUserDoc>("user")
        .find(
          { _id: { $in: userIds.map((id) => new ObjectId(id)) } },
          { projection: { email: 1 } }
        )
        .toArray()
    : []

  const emailById = new Map(
    users.map((user) => [String(user._id), user.email ?? ""])
  )

  return docs.map((payment) => ({
    sessionId: payment.sessionId ?? "",
    email:
      payment.customer_email ??
      (payment.userId ? emailById.get(payment.userId) : undefined) ??
      "Unknown customer",
    amountTotal:
      typeof payment.amount_total === "number" ? payment.amount_total : null,
    currency: payment.currency ?? null,
    status: payment.status ?? "unknown",
    paymentStatus: payment.payment_status ?? "unknown",
    paymentDate: payment.payment_date
      ? new Date(payment.payment_date).toISOString()
      : null,
  }))
}
