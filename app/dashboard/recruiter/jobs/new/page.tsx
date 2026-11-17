"use client"

import { useState } from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Briefcase, Calendar, FileText, MapPin, Wallet } from "lucide-react"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { createJob } from "@/lib/actions/jobs"

type JobType = "full-time" | "part-time" | "contract" | "internship"

// Flat form data, keys mirror the Figma layer names (isRemote, deadline, minSalary…).
export type JobFormData = {
  title: string
  companyName: string
  category: string
  jobType: JobType
  isRemote: boolean
  location: string
  deadline: string
  minSalary: string
  maxSalary: string
  salaryFrequency: string
  responsibilities: string
  requirements: string
}

const JOB_CATEGORIES = [
  "Engineering & Tech",
  "Design",
  "Product",
  "Marketing",
  "Infrastructure",
  "Quality",
]

const JOB_TYPES: JobType[] = [
  "full-time",
  "part-time",
  "contract",
  "internship",
]

const SALARY_FREQUENCIES = [
  "per hour",
  "per day",
  "per week",
  "per month",
  "per year",
]

// Shared form styling: quiet fields on the dark canvas, purple focus ring.
const inputClass =
  "h-10 rounded-lg border-white/10 bg-white/[0.04] text-sm text-white placeholder:text-white/40 focus-visible:border-[#5C53FE]/60 focus-visible:ring-[#5C53FE]/25"
const fieldGap = "flex flex-col gap-1.5"
const labelClass = "text-sm font-medium text-white/80"
const hintClass = "text-xs text-white/40"

type SectionMeta = {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
}

const SECTIONS: Record<string, SectionMeta> = {
  details: {
    icon: Briefcase,
    title: "Job details",
    description: "The essentials candidates see first.",
  },
  terms: {
    icon: MapPin,
    title: "Location & compensation",
    description: "Where the work happens and what it pays.",
  },
  description: {
    icon: FileText,
    title: "Role description",
    description: "Responsibilities and what you're looking for.",
  },
}

function SectionHeader({ id }: { id: keyof typeof SECTIONS }) {
  const { icon: Icon, title, description } = SECTIONS[id]

  return (
    <div className="mb-6 flex items-start gap-3">
      <span
        aria-hidden
        className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#5C53FE]/15 text-[#8B85FF]"
      >
        <Icon className="size-4" />
      </span>
      <div className="flex flex-col gap-0.5">
        <h2 className="font-heading text-base font-semibold tracking-[-0.01em] text-white">
          {title}
        </h2>
        <p className="text-xs text-white/40">{description}</p>
      </div>
    </div>
  )
}

export default function NewJobPage() {
  const [form, setForm] = useState<JobFormData>({
    title: "",
    companyName: "",
    category: "",
    jobType: "full-time",
    isRemote: false,
    location: "",
    deadline: "",
    minSalary: "",
    maxSalary: "",
    salaryFrequency: "per hour",
    responsibilities: "",
    requirements: "",
  })

  // Generic flat setter so every field is just setField("key")(value).
  const set =
    <K extends keyof JobFormData>(key: K) =>
    (value: JobFormData[K]) =>
      setForm((prev) => ({ ...prev, [key]: value }))

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const jobData: JobFormData = { ...form }

    const result = await createJob(jobData)
    console.log("createJob result:", result)
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-0">
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-2 text-sm">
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

      {/* Page heading */}
      <header className="mb-8">
        <h1 className="font-heading text-[28px] leading-[1.15] font-bold tracking-[-0.02em] text-white">
          Post a New Job
        </h1>
        <p className="mt-1.5 text-sm text-white/60">
          Fill in the position specifications to attract qualified talent across
          our network.
        </p>
      </header>

      <form
        id="new-job-form"
        onSubmit={handleSubmit}
        className="flex flex-col gap-5"
      >
        {/* 1. Job details */}
        <section className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
          <SectionHeader id="details" />

          <div className="flex flex-col gap-5">
            {/* Job Title */}
            <div className={fieldGap}>
              <Label htmlFor="title" className={labelClass}>
                Job title
              </Label>
              <Input
                id="title"
                name="title"
                required
                minLength={3}
                maxLength={80}
                value={form.title}
                onChange={(e) => set("title")(e.target.value)}
                placeholder="e.g. Senior Product Designer"
                className={inputClass}
              />
            </div>

            {/* Company Name & Job Category */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div className={fieldGap}>
                <Label htmlFor="companyName" className={labelClass}>
                  Company name
                </Label>
                <Input
                  id="companyName"
                  name="companyName"
                  required
                  value={form.companyName}
                  onChange={(e) => set("companyName")(e.target.value)}
                  placeholder="Acme Inc."
                  className={inputClass}
                />
              </div>
              <div className={fieldGap}>
                <Label htmlFor="category" className={labelClass}>
                  Job category
                </Label>
                <Select
                  value={form.category || ""}
                  onValueChange={(value) => set("category")(value ?? "")}
                >
                  <SelectTrigger
                    id="category"
                    className={cn(inputClass, "w-full")}
                  >
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {JOB_CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Job type — segmented control */}
            <fieldset className={fieldGap}>
              <legend className={labelClass}>Job type</legend>
              <RadioGroup
                value={form.jobType}
                onValueChange={(value) => set("jobType")(value as JobType)}
                className="grid grid-cols-2 gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-1 sm:grid-cols-4"
              >
                {JOB_TYPES.map((type) => {
                  const selected = form.jobType === type

                  return (
                    <Label
                      key={type}
                      htmlFor={`job-type-${type}`}
                      className={cn(
                        "flex h-9 cursor-pointer items-center justify-center rounded-md text-sm capitalize transition-colors has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-[#5C53FE]/40",
                        selected
                          ? "bg-[#5C53FE] text-white"
                          : "text-white/50 hover:text-white"
                      )}
                    >
                      <RadioGroupItem
                        value={type}
                        id={`job-type-${type}`}
                        className="sr-only"
                      />
                      {type}
                    </Label>
                  )
                })}
              </RadioGroup>
            </fieldset>
          </div>
        </section>

        {/* 2. Location & compensation */}
        <section className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
          <SectionHeader id="terms" />

          <div className="flex flex-col gap-5">
            {/* Remote Work Allowed (isRemote) */}
            <div className="flex items-center justify-between gap-4 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3">
              <div className="flex flex-col gap-0.5">
                <Label htmlFor="isRemote" className="text-sm text-white/80">
                  Remote work allowed
                </Label>
                <p className={hintClass}>
                  Enable worldwide or distributed candidate applications
                </p>
              </div>
              <Switch
                id="isRemote"
                checked={form.isRemote}
                onCheckedChange={(checked) => set("isRemote")(checked)}
              />
            </div>

            {/* Job Location & Application Deadline */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div className={fieldGap}>
                <Label htmlFor="location" className={labelClass}>
                  Job location{" "}
                  <span className="text-white/40">
                    {form.isRemote ? "(optional if remote)" : "(required)"}
                  </span>
                </Label>
                <Input
                  id="location"
                  name="location"
                  required={!form.isRemote}
                  value={form.location}
                  onChange={(e) => set("location")(e.target.value)}
                  placeholder="e.g. New York, USA"
                  className={inputClass}
                />
              </div>
              <div className={fieldGap}>
                <Label htmlFor="deadline" className={labelClass}>
                  Application deadline
                </Label>
                <Input
                  id="deadline"
                  name="deadline"
                  type="date"
                  value={form.deadline}
                  onChange={(e) => set("deadline")(e.target.value)}
                  className={cn(inputClass, "[color-scheme:dark]")}
                />
              </div>
            </div>

            {/* Salary Range (minSalary & maxSalary) */}
            <div className={fieldGap}>
              <Label className={labelClass}>
                <Wallet
                  aria-hidden
                  className="mr-1 inline size-3.5 text-white/40"
                />
                Salary range
              </Label>
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <Input
                  id="minSalary"
                  name="minSalary"
                  type="number"
                  min={0}
                  required
                  placeholder="Min"
                  aria-label="Minimum salary"
                  value={form.minSalary}
                  onChange={(e) => set("minSalary")(e.target.value)}
                  className={inputClass}
                />
                <span aria-hidden className="text-sm text-white/30">
                  —
                </span>
                <Input
                  id="maxSalary"
                  name="maxSalary"
                  type="number"
                  min={0}
                  required
                  placeholder="Max"
                  aria-label="Maximum salary"
                  value={form.maxSalary}
                  onChange={(e) => set("maxSalary")(e.target.value)}
                  className={inputClass}
                />
              </div>
              <Select
                value={form.salaryFrequency}
                onValueChange={(value) => set("salaryFrequency")(value ?? "")}
              >
                <SelectTrigger
                  id="salaryFrequency"
                  className={cn(inputClass, "w-full")}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SALARY_FREQUENCIES.map((frequency) => (
                    <SelectItem key={frequency} value={frequency}>
                      {frequency}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        {/* 3. Role description */}
        <section className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
          <SectionHeader id="description" />

          <div className="flex flex-col gap-5">
            <div className={fieldGap}>
              <div className="flex items-baseline justify-between">
                <Label htmlFor="responsibilities" className={labelClass}>
                  Key responsibilities
                </Label>
                <span className={hintClass}>
                  {form.responsibilities.length}/2000
                </span>
              </div>
              <Textarea
                id="responsibilities"
                name="responsibilities"
                required
                rows={5}
                maxLength={2000}
                placeholder="Describe the key responsibilities of the role…"
                value={form.responsibilities}
                onChange={(e) => set("responsibilities")(e.target.value)}
                className={cn(inputClass, "h-auto resize-none py-2.5")}
              />
            </div>
            <div className={fieldGap}>
              <div className="flex items-baseline justify-between">
                <Label htmlFor="requirements" className={labelClass}>
                  Qualifications &amp; requirements
                </Label>
                <span className={hintClass}>
                  {form.requirements.length}/2000
                </span>
              </div>
              <Textarea
                id="requirements"
                name="requirements"
                required
                rows={5}
                maxLength={2000}
                placeholder={
                  "• 3+ years of experience with…\n• Solid understanding of…"
                }
                value={form.requirements}
                onChange={(e) => set("requirements")(e.target.value)}
                className={cn(inputClass, "h-auto resize-none py-2.5")}
              />
            </div>
          </div>
        </section>
      </form>

      {/* Action bar: cancel + publish */}
      <div className="mt-6 flex items-center justify-end gap-3 border-t border-white/10 pt-6">
        <Link
          href="/dashboard/recruiter/jobs"
          className={buttonVariants({ variant: "ghost" })}
        >
          Cancel
        </Link>
        <Button
          type="submit"
          form="new-job-form"
          className="bg-[#5C53FE] hover:bg-[#6D64FF]"
        >
          <Briefcase aria-hidden />
          Publish Job
        </Button>
      </div>
    </div>
  )
}
