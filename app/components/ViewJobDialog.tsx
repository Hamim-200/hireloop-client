"use client"

import Link from "next/link"
import { Eye, Pencil, Users } from "lucide-react"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { JobRow } from "@/app/dashboard/recruiter/jobs/page"

const triggerClass =
  "flex size-8 items-center justify-center rounded-md border border-white/10 bg-white/[0.04] text-white/60 transition-colors hover:border-white/20 hover:text-white"

const formatCompensation = (job: JobRow) =>
  `€${job.minSalary} – €${job.maxSalary} / ${job.salaryFrequency.replace("per ", "")}`

const formatDate = (date: string) =>
  date
    ? new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      })
    : "—"

const chipClass =
  "inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs capitalize text-white/70"

const labelClass = "text-xs text-white/40"
const valueClass = "text-sm text-white/80"

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className={labelClass}>{label}</dt>
      <dd className={valueClass}>{value}</dd>
    </div>
  )
}

/** Read-only job details dialog behind the table's eye button. */
export function ViewJobDialog({ job }: { job: JobRow }) {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label={`View ${job.title}`}
            className={triggerClass}
          >
            <Eye aria-hidden className="size-4" />
          </button>
        }
      />

      <DialogContent className="max-h-[85vh] overflow-y-auto bg-[#101012] text-white ring-white/10 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-bold tracking-[-0.02em]">
            {job.title}
          </DialogTitle>
          <DialogDescription className="text-white/60">
            {job.companyName} ·{" "}
            {job.isRemote ? `Remote (${job.location})` : job.location}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              chipClass,
              job.status === "active"
                ? "border-emerald-400/30 bg-emerald-400/15 text-emerald-300"
                : "text-white/50"
            )}
          >
            {job.status}
          </span>
          <span className={chipClass}>{job.jobType}</span>
          <span className={chipClass}>{job.category}</span>
          {job.isRemote ? <span className={chipClass}>Remote</span> : null}
        </div>

        <dl className="grid grid-cols-2 gap-4 rounded-lg border border-white/10 bg-white/[0.03] p-4">
          <Detail label="Compensation" value={formatCompensation(job)} />
          <Detail
            label="Applicants"
            value={`${job.applicants} candidate${job.applicants === 1 ? "" : "s"}`}
          />
          <Detail label="Deadline" value={formatDate(job.deadline)} />
          <Detail label="Location" value={job.location || "—"} />
        </dl>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <h3 className="text-sm font-medium text-white/80">
              Key responsibilities
            </h3>
            <p className="text-sm whitespace-pre-line text-white/60">
              {job.responsibilities}
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <h3 className="text-sm font-medium text-white/80">
              Qualifications &amp; requirements
            </h3>
            <p className="text-sm whitespace-pre-line text-white/60">
              {job.requirements}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-4">
          <span className="flex items-center gap-1.5 text-xs text-white/40">
            <Users aria-hidden className="size-3.5" />
            {job.applicants} applicants so far
          </span>
          <div className="flex items-center gap-2">
            <DialogClose render={<Button variant="ghost" />}>Close</DialogClose>
            <Link
              href={`/dashboard/recruiter/jobs/${job._id}/edit`}
              className={cn(
                buttonVariants(),
                "bg-[#5C53FE] hover:bg-[#6D64FF]"
              )}
            >
              <Pencil aria-hidden />
              Edit
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
