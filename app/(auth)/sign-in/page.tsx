"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { AuthForm, AuthFormData } from "@/components/auth/auth-form"
import { authClient } from "@/lib/auth-client"
import { dashboardHomeFor } from "@/lib/dashboard-home"

export default function SignInPage() {
  const router = useRouter()
  const [error, setError] = React.useState<string | null>(null)

  const handleSignIn = async (data: AuthFormData) => {
    setError(null)

    // Read the destination from the URL so "Apply Now" can bounce a
    // signed-out visitor back to the job they were looking at.
    const redirectTo = new URLSearchParams(window.location.search).get(
      "redirectTo"
    )

    const { data: session, error: signInError } = await authClient.signIn.email(
      {
        email: data.email,
        password: data.password,
        rememberMe: true,
      }
    )

    if (signInError) {
      setError(signInError.message || "Invalid email or password.")
      return
    }

    // No explicit destination → land on the dashboard for the signed-in role.
    const destination =
      redirectTo || dashboardHomeFor(session?.user?.role as string | undefined)

    // Refresh so server components pick up the new session cookie, then
    // navigate to the requested page (or the role dashboard).
    router.refresh()
    router.push(destination)
  }

  return <AuthForm mode="signin" onSubmit={handleSignIn} error={error} />
}
