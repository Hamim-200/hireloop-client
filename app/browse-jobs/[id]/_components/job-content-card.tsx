// Main content card for the job details page — responsibilities and
// requirements, separated by a hairline border. Multi-line text renders as
// a bullet list; single paragraphs render as prose.

import type { JobDoc } from "@/lib/types/jobs"

const headingClass =
  "font-heading text-lg font-semibold tracking-[-0.01em] text-[#EDEDEF]"
const bodyClass = "text-sm leading-6 text-white/60"

/** "• A\n B" → ["A", "B"] — strips bullets and blank lines. */
const toBullets = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim().replace(/^•\s*/, ""))
    .filter(Boolean)

/** Figma bullet row: 6px white dot + text. */
function BulletList({ items }: { items: readonly string[] }) {
  return (
    <ul className="list-none">
      {items.map((item) => (
        <li key={item} className={`${bodyClass} flex items-start gap-4 py-1.5`}>
          <span
            aria-hidden
            className="mt-2.5 size-1.5 shrink-0 rounded-full bg-white/50"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

/** One narrative/bullet block — bullets when the text has several lines. */
function JobText({ text }: { text: string }) {
  const bullets = toBullets(text)
  return bullets.length > 1 ? (
    <BulletList items={bullets} />
  ) : (
    <p className={bodyClass}>{text}</p>
  )
}

export function JobContentCard({ job }: { job: JobDoc }) {
  return (
    <section className="surface-card p-6 sm:p-8">
      <div className="pb-6">
        <h2 className={headingClass}>Job Description</h2>
        <div className="mt-4">
          <JobText text={job.responsibilities} />
        </div>
      </div>

      <div className="border-t border-white/10 pt-6">
        <h2 className={headingClass}>Requirements</h2>
        <div className="mt-4">
          <JobText text={job.requirements} />
        </div>
      </div>
    </section>
  )
}
