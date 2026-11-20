"use client"

// Recovery action for the success page. If Stripe confirms the payment but the
// account upgrade did not land (network blip, interrupted redirect), retrying
// re-runs the same idempotent verification and refreshes the receipt.

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

export function RetryVerification({ sessionId }: { sessionId: string }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  const retry = async () => {
    setPending(true)
    try {
      const res = await fetch("/api/checkout_sessions/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionId }),
      })
      const data = await res.json().catch(() => null)

      if (res.ok && data?.success) {
        toast.add({
          type: "success",
          title: "Pro activated",
          description: "Your account now has unlimited applications.",
        })
        router.refresh()
      } else {
        toast.add({
          type: "error",
          title: "Still not activated",
          description:
            data?.message ?? "Please try again in a moment or contact support.",
        })
      }
    } catch {
      toast.add({
        type: "error",
        title: "Could not reach the server",
        description: "Check your connection and try again.",
      })
    } finally {
      setPending(false)
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={retry}
      disabled={pending}
      className="mt-3 gap-2 border-amber-400/30 bg-amber-400/10 text-amber-100 hover:bg-amber-400/20"
    >
      {pending ? (
        <Loader2 aria-hidden className="size-3.5 animate-spin" />
      ) : (
        <RefreshCw aria-hidden className="size-3.5" />
      )}
      {pending ? "Activating…" : "Retry activation"}
    </Button>
  )
}
