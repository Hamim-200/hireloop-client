const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

export type CheckoutVerification = {
  success: boolean
  message?: string
  premium?: boolean
}

/**
 * Ask the backend to verify a completed Stripe Checkout Session. The backend
 * re-reads the session from Stripe, records the payment and upgrades the user.
 * Idempotent: repeated calls for the same session succeed without double
 * charging or double-upgrading.
 */
export const verifyCheckoutSession = async (
  sessionId: string
): Promise<CheckoutVerification> => {
  try {
    const res = await fetch(`${BASE_URL}/payments/checkout-verify`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessionId }),
      cache: "no-store",
    })

    const data = await res.json().catch(() => null)
    return {
      success: Boolean(data?.success),
      message: data?.message,
      premium: data?.premium,
    }
  } catch {
    return { success: false, message: "Could not reach the payments service." }
  }
}
