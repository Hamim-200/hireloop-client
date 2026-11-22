// Shared job domain types + option lists — single source of truth for the
// new/edit job form (`app/components/JobForm`), the manage-jobs table
// (`dashboard/recruiter/jobs`), and the jobs API layer (`lib/api/jobs`).

export type JobType = "full-time" | "part-time" | "contract" | "internship"
export type JobStatus = "active" | "expired"

// Flat form data, keys mirror the Figma layer names (isRemote, deadline,
// minSalary…). Server-owned fields (applicants, status, postedAt) stay out so
// a form submit can never overwrite them.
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

// Saved document: form fields + server-owned bookkeeping.
export type JobDoc = JobFormData & {
  _id: string
  /** better-auth id of the recruiter who posted the job (older jobs lack it). */
  recruiterId?: string
  /** Reserved for the company-profile flow. */
  companyId?: string
  applicants?: number
  status?: JobStatus
  /** ISO date the job was published at (set by the backend on create). */
  postedAt?: string
}

/** Table/list row: server-owned fields are always present on stored jobs. */
export type JobRow = JobFormData & {
  _id: string
  recruiterId?: string
  companyId?: string
  applicants: number
  status: JobStatus
  /** ISO date the job was published at (set by the backend on create). */
  postedAt?: string
}

export const JOB_TYPES: JobType[] = [
  "full-time",
  "part-time",
  "contract",
  "internship",
]

export const JOB_CATEGORIES = [
  "Engineering & Tech",
  "Design",
  "Product",
  "Marketing",
  "Infrastructure",
  "Quality",
]

export const SALARY_FREQUENCIES = [
  "per hour",
  "per day",
  "per week",
  "per month",
  "per year",
]
