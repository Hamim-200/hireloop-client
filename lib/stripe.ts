import "server-only"

import Stripe from "stripe"

// Server-only Stripe client. Instantiated lazily: `new Stripe("")` throws, and
// the app must still build/boot before a key is configured (the checkout pages
// show setup guidance instead of crashing).
let client: Stripe | null = null

/** True when STRIPE_SECRET_KEY is present, so pages can show setup guidance. */
export const isStripeConfigured = () => Boolean(process.env.STRIPE_SECRET_KEY)

export const getStripe = (): Stripe | null => {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) return null
  client ??= new Stripe(key)
  return client
}
