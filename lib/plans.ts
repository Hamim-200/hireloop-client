// Billing plan metadata — shared by the checkout page, the checkout API route
// and the seeker billing page so the order summary can never drift.

/** Applications a free seeker may submit before upgrading. */
export const FREE_APPLICATION_LIMIT = 2

/** Job posts a free recruiter may publish before upgrading. */
export const FREE_JOB_LIMIT = 3

export const PRO_PLAN = {
  name: "Hireloop Pro",
  description: "Unlimited job applications and priority visibility",
  /** Stripe expects the smallest currency unit (cents). */
  unitAmount: 2000,
  currency: "usd",
  priceLabel: "$20.00",
} as const
