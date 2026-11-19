"use client"

import { useRouter } from "next/navigation"

import { JobForm, type JobFormData } from "@/app/components/JobForm"
import type { JobDoc } from "@/lib/types/jobs"
import { updateJob } from "@/lib/actions/jobs"
import { toast } from "@/components/ui/toast"

/** Pick just the form-owned fields out of a stored job document. */
const toFormData = (job: JobDoc): JobFormData => ({
  title: job.title,
  companyName: job.companyName,
  category: job.category,
  jobType: job.jobType,
  isRemote: job.isRemote,
  location: job.location,
  deadline: job.deadline,
  minSalary: job.minSalary,
  maxSalary: job.maxSalary,
  salaryFrequency: job.salaryFrequency,
  responsibilities: job.responsibilities,
  requirements: job.requirements,
})

export function EditJobForm({ job }: { job: JobDoc }) {
  const router = useRouter()

  const handleSubmit = async (data: JobFormData) => {
    const result = await updateJob(job._id, data)

    if (result?.matchedCount) {
      toast.add({
        title: "Job updated",
        description: "Your changes are now live on the listings page.",
      })
      router.push("/dashboard/recruiter/jobs")
      router.refresh()
    }
  }

  return (
    <JobForm
      initial={toFormData(job)}
      submitLabel="Save Changes"
      cancelHref="/dashboard/recruiter/jobs"
      onSubmit={handleSubmit}
    />
  )
}
