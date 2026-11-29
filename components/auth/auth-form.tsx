"use client"

import * as React from "react"
import Link from "next/link"
import { Eye, EyeOff, ImagePlus, Lock, Mail, User, Users } from "lucide-react"

import { cn } from "@/lib/utils"

export type AuthMode = "signin" | "signup"

// TODO: Replace this with better-auth (`@/lib/auth-client`) once the backend
// integration is wired up. For now it only reports the collected data.
// Roles mirror the `user.additionalFields.role` enum in `lib/auth.ts`.
export type UserRole = "seeker" | "recruiter" | "admin"

export type AuthFormData = {
  email: string
  password: string
  name?: string
  role?: UserRole
  /** Compressed data URL stored in better-auth's built-in `user.image`. */
  image?: string
}

const AVATAR_SIZE = 256

/** Centre-crop + downscale an uploaded avatar into a small data URL. */
const resizeImage = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new window.Image()

    img.onload = () => {
      try {
        const side = Math.min(img.width, img.height)
        const sx = (img.width - side) / 2
        const sy = (img.height - side) / 2
        const canvas = document.createElement("canvas")
        canvas.width = AVATAR_SIZE
        canvas.height = AVATAR_SIZE
        const ctx = canvas.getContext("2d")
        if (!ctx) throw new Error("Canvas is unavailable")
        ctx.drawImage(img, sx, sy, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE)
        resolve(canvas.toDataURL("image/jpeg", 0.82))
      } catch (error) {
        reject(error)
      } finally {
        URL.revokeObjectURL(url)
      }
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error("Could not read that image"))
    }

    img.src = url
  })

const COPY = {
  signin: {
    title: "Welcome back",
    subtitle: "Sign in to continue your job hunt.",
    submitLabel: "Sign In",
    showName: false,
    footer: "New to HireLoop?",
    footerLinkHref: "/sign-up",
    footerLinkLabel: "Create an account",
  },
  signup: {
    title: "Create your account",
    subtitle: "Three minutes to set up. Matches start arriving today.",
    submitLabel: "Sign Up",
    showName: true,
    footer: "Already have an account?",
    footerLinkHref: "/sign-in",
    footerLinkLabel: "Sign in",
  },
} as const

const inputClass =
  "h-11 w-full rounded-lg border border-white/10 bg-white/[0.04] pl-10 pr-3 text-sm text-white outline-none transition-colors placeholder:text-white/40 focus:border-[#5C53FE]/60 focus:ring-2 focus:ring-[#5C53FE]/25 aria-invalid:border-destructive/60"
const labelClass = "mb-1.5 block text-left text-sm text-white/60"

// Sign-up role picker — values match better-auth's `role` field in lib/auth.ts.
// Admin is intentionally absent: the admin account is provisioned separately
// and can only sign in, never be created from the public form.
const ROLES: {
  value: UserRole
  label: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  { value: "seeker", label: "Job Seeker", icon: Users },
  { value: "recruiter", label: "Recruiter", icon: User },
]

const rolePillClass =
  "flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border px-2 py-3 text-sm transition-colors has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-[#5C53FE]/40"

export function AuthForm({
  mode,
  onSubmit,
  error,
}: {
  mode: AuthMode
  /** Called with the collected form values when the form is submitted. */
  onSubmit?: (data: AuthFormData) => void
  /** Shown under the submit button, e.g. an auth API error message. */
  error?: string | null
}) {
  const copy = COPY[mode]
  const isSignup = mode === "signup"

  const [values, setValues] = React.useState<AuthFormData>({
    email: "",
    password: "",
    name: "",
    role: "seeker",
  })
  const [showPassword, setShowPassword] = React.useState(false)
  const [imageError, setImageError] = React.useState<string | null>(null)

  const setField =
    (field: keyof AuthFormData) =>
    (event: React.ChangeEvent<HTMLInputElement>) =>
      setValues((prev) => ({ ...prev, [field]: event.target.value }))

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]
    // Reset so picking the same file again still fires onChange.
    event.target.value = ""
    if (!file) return

    setImageError(null)

    if (!file.type.startsWith("image/")) {
      setImageError("Choose an image file (PNG, JPG or WebP).")
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setImageError("Choose an image smaller than 10 MB.")
      return
    }

    try {
      const image = await resizeImage(file)
      setValues((prev) => ({ ...prev, image }))
    } catch {
      setImageError("Could not read that image. Try another file.")
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const data: AuthFormData = {
      email: values.email,
      password: values.password,
      ...(isSignup
        ? {
            name: values.name,
            role: values.role,
            image: values.image || undefined,
          }
        : {}),
    }
    onSubmit?.(data)
  }

  return (
    <div className="w-full rounded-xl border border-white/10 bg-white/[0.03] p-8">
      <div className="mb-8 flex flex-col gap-2 text-center">
        <h1 className="font-heading text-2xl leading-tight font-bold tracking-[-0.02em] text-white">
          {copy.title}
        </h1>
        <p className="text-sm text-white/60">{copy.subtitle}</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {copy.showName ? (
          <fieldset>
            <legend className={labelClass}>Joining HireLoop as</legend>
            <div className="grid grid-cols-3 gap-2">
              {ROLES.map(({ value, label, icon: Icon }) => {
                const selected = values.role === value

                return (
                  <label
                    key={value}
                    className={cn(
                      rolePillClass,
                      selected
                        ? "border-[#5C53FE]/70 bg-[#5C53FE]/10 text-white"
                        : "border-white/10 bg-white/[0.04] text-white/60 hover:border-white/20 hover:text-white"
                    )}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={value}
                      checked={selected}
                      onChange={() =>
                        setValues((prev) => ({ ...prev, role: value }))
                      }
                      className="sr-only"
                    />
                    <Icon aria-hidden className="size-5" />
                    <span>{label}</span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        ) : null}

        {copy.showName ? (
          <div>
            <span className={labelClass}>
              Profile photo <span className="text-white/30">(optional)</span>
            </span>
            <div className="flex items-center gap-3">
              <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-white/[0.04]">
                {values.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- data URL, no optimizer needed
                  <img
                    src={values.image}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  <ImagePlus aria-hidden className="size-5 text-white/40" />
                )}
              </span>
              <div className="flex min-w-0 flex-col gap-1.5">
                <label
                  htmlFor="image"
                  className="inline-flex h-9 w-fit cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-sm text-white/70 transition-colors hover:border-white/20 hover:text-white"
                >
                  <ImagePlus aria-hidden className="size-4" />
                  {values.image ? "Change photo" : "Upload photo"}
                </label>
                <input
                  id="image"
                  name="image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="sr-only"
                />
                {values.image ? (
                  <button
                    type="button"
                    onClick={() =>
                      setValues((prev) => ({ ...prev, image: undefined }))
                    }
                    className="w-fit text-left text-xs text-white/40 transition-colors hover:text-white"
                  >
                    Remove photo
                  </button>
                ) : (
                  <p className="text-xs text-white/40">
                    PNG, JPG or WebP — square images look best.
                  </p>
                )}
              </div>
            </div>
            {imageError ? (
              <p role="alert" className="mt-2 text-xs text-destructive">
                {imageError}
              </p>
            ) : null}
          </div>
        ) : null}

        {copy.showName ? (
          <div>
            <label htmlFor="name" className={labelClass}>
              Full name
            </label>
            <div className="relative">
              <User
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/40"
              />
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                minLength={2}
                maxLength={80}
                value={values.name ?? ""}
                onChange={setField("name")}
                placeholder="Jane Doe"
                className={inputClass}
              />
            </div>
          </div>
        ) : null}

        <div>
          <label htmlFor="email" className={labelClass}>
            Email address
          </label>
          <div className="relative">
            <Mail
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-white/50"
            />
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={values.email}
              onChange={setField("email")}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="password" className={labelClass}>
              Password
            </label>
            {isSignup ? null : (
              <Link
                href="/forgot-password"
                className="mb-2 text-sm text-[#8B85FF] transition-colors hover:text-white"
              >
                Forgot password?
              </Link>
            )}
          </div>
          <div className="relative">
            <Lock
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-white/50"
            />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isSignup ? "new-password" : "current-password"}
              required
              minLength={8}
              maxLength={72}
              value={values.password}
              onChange={setField("password")}
              placeholder={isSignup ? "At least 8 characters" : "Your password"}
              className={cn(inputClass, "pr-11")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-white/50 transition-colors hover:text-white"
            >
              {showPassword ? (
                <EyeOff aria-hidden className="size-4" />
              ) : (
                <Eye aria-hidden className="size-4" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="mt-1 h-11 w-full rounded-lg bg-[#5C53FE] text-sm font-medium text-white transition-colors hover:bg-[#6D64FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5C53FE]/50"
        >
          {copy.submitLabel}
        </button>

        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}
      </form>

      <p className="mt-8 text-center text-sm text-white/60">
        {copy.footer}{" "}
        <Link
          href={copy.footerLinkHref}
          className="font-medium text-[#8B85FF] transition-colors hover:text-white"
        >
          {copy.footerLinkLabel}
        </Link>
      </p>
    </div>
  )
}
