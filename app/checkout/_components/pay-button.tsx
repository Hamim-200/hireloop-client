"use client"

// Pay action for the checkout page. Real payment collection happens on
// Stripe's hosted Checkout page, so this button hands off there. It posts to
// our own route (which creates the session server-side, keeping the secret
// key out of the browser) and then follows the returned URL.

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { toast } from "@/components/ui/toast"

export function PayButton({
  label,
  returnTo,
}: {
  label: string
  /** Page to send the user back to after a successful payment. */
  returnTo?: string
}) {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPending(true)

    try {
      const res = await fetch("/api/checkout_sessions", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "content-type": "application/json",
        },
        body: JSON.stringify({ returnTo }),
      })
      const data = await res.json().catch(() => null)

      if (res.status === 401) {
        router.push("/sign-in?redirectTo=/checkout")
        return
      }

      if (!res.ok || !data?.url) {
        toast.add({
          type: res.status === 503 ? "warning" : "error",
          title: "Could not start checkout",
          description: data?.error ?? "Something went wrong. Please try again.",
        })
        return
      }

      window.location.assign(data.url)
    } catch {
      toast.add({
        type: "error",
        title: "Could not start checkout",
        description: "Check your connection and try again.",
      })
    } finally {
      setPending(false)
    }
  }

  return (
    // Native action keeps the flow working without JavaScript; the handler
    // intercepts when JS is available so errors can be shown inline.
    <form action="/api/checkout_sessions" method="POST" onSubmit={handleSubmit}>
      {returnTo ? (
        <input type="hidden" name="returnTo" value={returnTo} />
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="btn-brand flex h-[60px] w-full items-center justify-center gap-2 rounded-lg text-lg font-semibold text-white shadow-[0_4px_6px_-4px_rgba(92,83,254,0.3),0_10px_15px_-3px_rgba(92,83,254,0.3)] transition-colors disabled:opacity-60"
      >
        {pending ? (
          <Loader2 aria-hidden className="size-5 animate-spin" />
        ) : null}
        {pending ? "Redirecting…" : label}
      </button>
    </form>
  )
}
