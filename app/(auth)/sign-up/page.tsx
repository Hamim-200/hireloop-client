"use client"

import * as React from "react"

import { AuthForm, AuthFormData } from "@/components/auth/auth-form"
import { authClient } from "@/lib/auth-client"
import { useRouter } from "next/navigation"

export default function SignUpPage() {
  const router = useRouter()
  const [error, setError] = React.useState<string | null>(null)

  const handleSignUp = async (data: AuthFormData) => {
    setError(null)

    const { error: signUpError } = await authClient.signUp.email({
      name: data.name as string,
      email: data.email,
      password: data.password,
      image: data.image,
      callbackURL: "/",
      // Admin accounts are provisioned separately and rejected server-side.
      role: data.role,
    })

    if (signUpError) {
      // e.g. 422 "User already exists. Use another email."
      setError(signUpError.message || "Something went wrong. Please try again.")
      return
    }

    // Refresh so server components pick up the new session cookie, then navigate.
    router.refresh()
    router.push("/")
  }

  return <AuthForm mode="signup" onSubmit={handleSignUp} error={error} />
}
