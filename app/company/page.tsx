import Link from "next/link"
import { ArrowRight, Globe2, HeartHandshake, Users } from "lucide-react"

const VALUES = [
  {
    icon: Users,
    title: "People first",
    body: "Every listing is reviewed, every applicant is a person, and every application gets a real response.",
  },
  {
    icon: Globe2,
    title: "Open to everyone",
    body: "Remote, hybrid or on-site — we help talent find teams regardless of where they happen to live.",
  },
  {
    icon: HeartHandshake,
    title: "Built on trust",
    body: "Clear salaries, verified companies and no pay-to-apply tricks. Just honest hiring.",
  },
] as const

export default function CompanyPage() {
  return (
    <main className="bg-[#0A0A0B] text-white">
      <section className="relative overflow-hidden border-b border-white/5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[-260px] left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-[#5C53FE]/10 blur-[140px]"
        />
        <div className="relative mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-28">
          <span className="font-badge text-xs tracking-[0.18em] text-[#8B85FF] uppercase">
            Company
          </span>
          <h1 className="mt-4 font-heading text-4xl leading-[1.1] font-bold tracking-[-0.02em] sm:text-5xl">
            Hiring, without the noise.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/60 sm:text-lg">
            HireLoop is a focused job board for people who care about the work.
            We keep the listings curated, the salaries visible and the
            application process short — for candidates and recruiters alike.
          </p>
          <Link
            href="/browse-jobs"
            className="btn-brand mt-8 inline-flex h-11 items-center gap-2 rounded-lg px-5 text-sm font-semibold text-white transition-colors"
          >
            Browse open roles
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          {VALUES.map(({ icon: Icon, title, body }) => (
            <article key={title} className="surface-card p-6">
              <span className="brand-chip flex size-11 items-center justify-center rounded-lg">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <h2 className="mt-6 font-heading text-lg font-semibold text-white">
                {title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-white/55">{body}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
