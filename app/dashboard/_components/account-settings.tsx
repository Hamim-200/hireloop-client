"use client"

// Account settings shared by the seeker, recruiter and admin dashboards.
// The name is editable through better-auth; email/role/plan are read-only.

import { useState } from "react"
import { useRouter } from "next/navigation"

import { RolePill } from "@/components/shared/role-pill"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth-client"
import { formatDeadline } from "@/lib/formatters"
import type { UserRole } from "@/lib/types/user"

export function AccountSettings({
  name,
  email,
  role,
  premium,
  createdAt,
}: {
  name: string
  email: string
  role: UserRole
  premium: boolean
  createdAt: string
}) {
  const router = useRouter()
  const [nameValue, setNameValue] = useState(name)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextName = nameValue.trim()
    if (nextName.length < 2) {
      toast.add({
        type: "error",
        title: "Name is too short",
        description: "Use at least 2 characters.",
      })
      return
    }
    if (nextName === name) {
      toast.add({
        title: "Nothing to save",
        description: "Your name has not changed.",
      })
      return
    }

    setSaving(true)
    try {
      const { error } = await authClient.updateUser({ name: nextName })

      if (error) {
        toast.add({
          type: "error",
          title: "Could not save changes",
          description: error.message ?? "Please try again.",
        })
        return
      }

      toast.add({
        type: "success",
        title: "Profile updated",
        description: "Your display name has been saved.",
      })
      router.refresh()
    } catch {
      toast.add({
        type: "error",
        title: "Could not save changes",
        description: "The server could not be reached. Please try again.",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="surface-card p-6">
        <h2 className="font-heading text-lg font-semibold tracking-[-0.01em] text-white">
          Profile
        </h2>
        <p className="mt-1 text-sm text-white/50">
          This is how your name appears across HireLoop.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="settings-name" className="text-sm text-white/80">
              Full name
            </Label>
            <Input
              id="settings-name"
              value={nameValue}
              onChange={(event) => setNameValue(event.target.value)}
              placeholder="Your name"
              className="h-10 rounded-lg border-white/10 bg-white/[0.04] text-sm text-white placeholder:text-white/40 focus-visible:border-[#5C53FE]/60"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="settings-email" className="text-sm text-white/80">
              Email address
            </Label>
            <Input
              id="settings-email"
              value={email}
              disabled
              className="h-10 rounded-lg border-white/10 bg-white/[0.02] text-sm text-white/60 disabled:opacity-100"
            />
            <p className="text-xs text-white/40">
              Email changes are not supported yet.
            </p>
          </div>

          <div className="flex justify-end border-t border-white/10 pt-5">
            <Button
              type="submit"
              disabled={saving}
              className="bg-[#5C53FE] hover:bg-[#6D64FF] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </form>
      </section>

      <aside className="surface-card h-fit p-6">
        <h2 className="font-heading text-base font-semibold text-white">
          Account
        </h2>
        <dl className="mt-4 flex flex-col gap-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-white/50">Role</dt>
            <dd>
              <RolePill role={role} />
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-white/50">Plan</dt>
            <dd
              className={
                premium
                  ? "rounded-full border border-[#5C53FE]/40 bg-[#5C53FE]/15 px-2.5 py-0.5 text-xs font-medium text-[#A6A1FF]"
                  : "text-white/70"
              }
            >
              {premium ? "Hireloop Pro" : "Free"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-white/50">Member since</dt>
            <dd className="text-white/70">{formatDeadline(createdAt)}</dd>
          </div>
        </dl>
      </aside>
    </div>
  )
}
