"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"

import { JobForm, type JobFormData } from "@/app/components/JobForm"
import { PageContainer, PageHeader } from "@/components/dashboard/page-shell"
import { createJob } from "@/lib/actions/jobs"
import { FREE_JOB_LIMIT } from "@/lib/plans"
import { toast } from "@/components/ui/toast"

export default function NewJobPage() {
  const router = useRouter()

  const handleSubmit = async (data: JobFormData) => {
    // The API records the owner from the verified session token.
    const result = await createJob(data)

    // Free recruiters hit the 3-post allowance — send them to upgrade.
    if (!result.ok) {
      if (result.upgrade) {
        toast.add({
          type: "warning",
          title: "Free plan limit reached",
          description: `Free accounts can post ${FREE_JOB_LIMIT} jobs. Upgrade to Hireloop Pro for unlimited posts.`,
        })
        router.push("/checkout?reason=job-limit")
        return
      }

      toast.add({
        type: "error",
        title: "Could not create job",
        description: result.error ?? "Something went wrong. Please try again.",
      })
      return
    }

    if (result?.acknowledged) {
      toast.add({
        title: "Job created",
        description: "Your job post is now live on the listings page.",
      })
      // Back to Manage Jobs so the recruiter sees the new row immediately.
      router.push("/dashboard/recruiter/jobs")
      router.refresh()
    }
  }

  return (
    <PageContainer>
      {/* Breadcrumb */}
      <nav className="mb-5 flex items-center gap-2 text-sm">
        <Link
          href="/dashboard/recruiter/jobs"
          className="text-white/40 transition-colors hover:text-white/70"
        >
          Manage Jobs
        </Link>
        <span aria-hidden className="text-white/20">
          /
        </span>
        <span className="text-white/80">New listing</span>
      </nav>

      <PageHeader
        title="Post a New Job"
        subtitle="Fill in the position specifications to attract qualified talent across our network."
      />

      <JobForm
        submitLabel="Publish Job"
        cancelHref="/dashboard/recruiter/jobs"
        onSubmit={handleSubmit}
      />
    </PageContainer>
  )
}
