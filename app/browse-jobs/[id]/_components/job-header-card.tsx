"use client"

// Header card for the job details page — logo tile, title, company line,
// and the bookmark + Apply Now actions.

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bookmark, BookmarkCheck, Check, Loader2, Sparkles } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useSession } from "@/lib/auth-client"
import {
  createApplication,
  getApplications,
  getApplicationsCount,
} from "@/lib/api/applications"
import { FREE_APPLICATION_LIMIT, PRO_PLAN } from "@/lib/plans"
import type { ApplicationFormData } from "@/lib/types/applications"
import type { JobDoc } from "@/lib/types/jobs"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import { toggleSavedJob, useSavedJobIds } from "@/lib/saved-jobs"

export function JobHeaderCard({ job }: { job: JobDoc }) {
  const { data: session } = useSession()
  const router = useRouter()
  const user = session?.user
  const userId = user?.id
  const userRole = user?.role

  const [applying, setApplying] = useState(false)
  const [applied, setApplied] = useState(false)
  // Free-plan allowance, loaded once so the page can warn before the user
  // clicks Apply instead of only failing on submit.
  const [access, setAccess] = useState<{
    premium: boolean
    count: number
  } | null>(null)
  const [limitOpen, setLimitOpen] = useState(false)

  const atLimit = Boolean(
    access && !access.premium && access.count >= FREE_APPLICATION_LIMIT
  )
  const remaining =
    access && !access.premium
      ? Math.max(0, FREE_APPLICATION_LIMIT - access.count)
      : null

  // Restore the bookmark state after hydration via an external store.
  const savedIds = useSavedJobIds()
  const saved = savedIds.includes(job._id)

  // Load the seeker's application count so "apply" can be honest about the
  // free limit before the click. Premium comes from the signed-in session, so
  // the page never calls the API from the browser.
  useEffect(() => {
    if (!userId || userRole !== "seeker") return

    let active = true
    getApplicationsCount(`applicantId=${userId}`).then((count) => {
      if (active) setAccess({ premium: Boolean(user?.premium), count })
    })

    return () => {
      active = false
    }
  }, [userId, userRole, user?.premium])

  // A seeker who already applied should see "Applied" instead of "Apply Now".
  useEffect(() => {
    if (!userId || userRole !== "seeker") return

    let active = true
    getApplications(`applicantId=${userId}&jobId=${job._id}`).then((rows) => {
      if (active) setApplied(rows.length > 0)
    })
    return () => {
      active = false
    }
  }, [job._id, userId, userRole])

  const toggleSaved = () => {
    const nowSaved = toggleSavedJob(job._id)
    toast.add({
      title: nowSaved ? "Saved to bookmarks" : "Removed from bookmarks",
      description: nowSaved
        ? "You can find it again from the Saved Jobs menu."
        : "This job is no longer in your bookmarks.",
    })
  }

  // Send the seeker to the upgrade page, remembering which job was blocked so
  // checkout can explain the limit and return them here afterwards.
  const upgradeHref = `/checkout?reason=limit&jobId=${job._id}`

  const handleApplyNow = async () => {
    if (!user) {
      const redirectTo = encodeURIComponent(`/browse-jobs/${job._id}`)
      router.push(`/sign-in?redirectTo=${redirectTo}`)
      return
    }

    if (user.role !== "seeker") {
      toast.add({
        type: "warning",
        title: "Job seeker accounts only",
        description: "Sign in with a job seeker account to apply for roles.",
      })
      return
    }

    if (applied) {
      toast.add({
        title: "Already applied",
        description: "This application is already in your dashboard.",
      })
      return
    }

    // Known to be out of free applications — ask for the upgrade right away.
    if (atLimit) {
      setLimitOpen(true)
      return
    }

    const application: ApplicationFormData = {
      jobId: job._id,
      applicantId: user.id,
      email: user.email,
      jobTitle: job.title,
      companyName: job.companyName,
      jobType: job.jobType,
      isRemote: job.isRemote,
      location: job.location,
      minSalary: job.minSalary,
      maxSalary: job.maxSalary,
      salaryFrequency: job.salaryFrequency,
      deadline: job.deadline,
      appliedAt: new Date().toISOString(),
      status: "applied",
      archived: false,
    }

    setApplying(true)
    try {
      // Free accounts may apply a limited number of times; premium accounts
      // are unlimited. Premium is read from the session and the count from the
      // token-scoped server action, so neither can be spoofed in the browser.
      const applicationCount = await getApplicationsCount(
        `applicantId=${user.id}`
      )
      const isPremium = Boolean(user.premium)
      setAccess({ premium: isPremium, count: applicationCount })

      if (!isPremium && applicationCount >= FREE_APPLICATION_LIMIT) {
        setLimitOpen(true)
        return
      }

      const result = await createApplication(application)

      if (result?.insertedId) {
        setApplied(true)
        setAccess((prev) => (prev ? { ...prev, count: prev.count + 1 } : prev))
        toast.add({
          type: "success",
          title: "Application submitted",
          description: `Your application for ${job.title} is now in your dashboard.`,
        })
        router.refresh()
      } else if (result?.upgrade) {
        // Server-side backstop: the free allowance is exhausted.
        setAccess((prev) => ({
          premium: false,
          count: Math.max(prev?.count ?? 0, FREE_APPLICATION_LIMIT),
        }))
        setLimitOpen(true)
      } else if (result?.error) {
        // The backend rejects duplicate applications with a 409.
        setApplied(true)
        toast.add({
          type: "info",
          title: "Already applied",
          description: result.error,
        })
      } else {
        toast.add({
          type: "error",
          title: "Could not submit application",
          description: "Please try again in a moment.",
        })
      }
    } catch {
      toast.add({
        type: "error",
        title: "Could not submit application",
        description: "Check your connection and try again.",
      })
    } finally {
      setApplying(false)
    }
  }

  return (
    <section className="surface-card flex flex-wrap items-start justify-between gap-6 p-6 sm:p-8">
      <div className="flex min-w-0 flex-wrap items-start gap-5">
        <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] sm:size-20">
          <span className="brand-chip flex size-14 items-center justify-center rounded-xl font-heading text-2xl font-semibold sm:size-[70px]">
            {job.companyName.charAt(0)}
          </span>
        </div>

        <div className="min-w-0">
          <h1 className="font-heading text-[26px] leading-tight font-bold tracking-[-0.02em] text-[#EDEDEF] sm:text-[32px]">
            {job.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="text-base font-semibold text-white/70 sm:text-lg">
              {job.companyName}
            </span>
            <span aria-hidden className="size-1 rounded-full bg-white/30" />
            <span className="text-sm text-[#EDEDEF]">
              {job.location}
              {job.isRemote ? " (Remote)" : ""}
            </span>
            <span aria-hidden className="size-1 rounded-full bg-white/30" />
            <span className="text-sm text-[#EDEDEF] capitalize">
              {job.jobType}
            </span>
          </div>
        </div>
      </div>

      <div className="flex w-full items-center gap-3 sm:w-auto">
        <button
          type="button"
          aria-label={
            saved
              ? `Remove ${job.title} from bookmarks`
              : `Bookmark ${job.title}`
          }
          aria-pressed={saved}
          onClick={toggleSaved}
          className={cn(
            "flex size-11 items-center justify-center rounded-lg border transition-colors",
            saved
              ? "border-[#5C53FE]/50 bg-[#5C53FE]/15 text-[#A6A1FF]"
              : "border-white/10 bg-white/[0.04] text-white/70 hover:border-white/25 hover:text-white"
          )}
        >
          {saved ? (
            <BookmarkCheck aria-hidden className="size-5" />
          ) : (
            <Bookmark aria-hidden className="size-5" />
          )}
        </button>

        {applied ? (
          <>
            <span className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-4 text-sm font-medium text-emerald-300 sm:flex-none">
              <Check aria-hidden className="size-4" />
              Applied
            </span>
            <Link
              href="/dashboard/seeker/applications"
              className="flex h-11 flex-1 items-center justify-center rounded-lg bg-white px-4 text-sm font-semibold text-[#0B0B0C] transition-colors hover:bg-white/90 sm:flex-none"
            >
              View applications
            </Link>
          </>
        ) : (
          <button
            type="button"
            onClick={handleApplyNow}
            disabled={applying}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-[#0B0B0C] shadow-[0_1px_2px_rgba(0,0,0,0.35)] transition-colors hover:bg-white/90 disabled:opacity-60 sm:flex-none"
          >
            {applying ? (
              <Loader2 aria-hidden className="size-4 animate-spin" />
            ) : atLimit ? (
              <Sparkles aria-hidden className="size-4" />
            ) : null}
            {applying
              ? "Applying…"
              : atLimit
                ? "Upgrade to apply"
                : "Apply Now"}
          </button>
        )}
      </div>

      {userRole === "seeker" && access && !access.premium ? (
        remaining === 0 ? (
          <div className="flex w-full flex-col gap-2.5 rounded-lg border border-[#5C53FE]/35 bg-[#5C53FE]/10 px-4 py-3.5 text-sm text-[#D6D3FF] sm:flex-row sm:items-center">
            <Sparkles aria-hidden className="size-4 shrink-0 text-[#A6A1FF]" />
            <p className="flex-1">
              You&apos;ve used all {FREE_APPLICATION_LIMIT} free applications.
              Hireloop Pro removes the limit so you can apply to this job and as
              many others as you like.
            </p>
            <Link
              href={upgradeHref}
              className="btn-brand inline-flex h-9 shrink-0 items-center justify-center rounded-lg px-3.5 text-sm font-semibold text-white transition-colors"
            >
              Get Pro — {PRO_PLAN.priceLabel}
            </Link>
          </div>
        ) : remaining === 1 ? (
          <p className="w-full text-xs text-white/45">
            1 free application left on the Free plan.{" "}
            <Link
              href={upgradeHref}
              className="text-[#A6A1FF] underline-offset-4 hover:underline"
            >
              Upgrade for unlimited applications
            </Link>
            .
          </p>
        ) : null
      ) : null}

      <AlertDialog open={limitOpen} onOpenChange={setLimitOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-[#5C53FE]/15 text-[#A6A1FF]">
              <Sparkles aria-hidden className="size-5" />
            </AlertDialogMedia>
            <AlertDialogTitle>Free applications used up</AlertDialogTitle>
            <AlertDialogDescription>
              Free accounts can apply to {FREE_APPLICATION_LIMIT} jobs. Upgrade
              to {PRO_PLAN.name} for {PRO_PLAN.priceLabel} to apply to this job
              and as many others as you like.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Maybe later</AlertDialogCancel>
            <AlertDialogAction
              render={<Link href={upgradeHref} />}
              nativeButton={false}
              className="btn-brand font-semibold text-white"
            >
              View Pro plan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
