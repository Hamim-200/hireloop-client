// Shown when a session token is missing/expired or the account does not have
// the role a dashboard area requires (part 6: token verification).

import Image from "next/image"
import Link from "next/link"
import { LockKeyhole, LogIn } from "lucide-react"

export default function UnauthorizedPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0A0A0B] px-4 py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 size-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#5C53FE]/10 blur-[120px]"
      />

      <section className="surface-card relative w-full max-w-md px-6 py-10 text-center sm:px-10">
        <Link href="/" className="inline-flex justify-center">
          <Image
            src="/logo.png"
            alt="HireLoop"
            width={840}
            height={270}
            className="h-7 w-auto"
          />
        </Link>

        <span
          aria-hidden
          className="mx-auto mt-8 flex size-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.04]"
        >
          <LockKeyhole className="size-6 text-[#A6A1FF]" />
        </span>

        <h1 className="mt-6 font-heading text-[22px] font-semibold tracking-[-0.02em] text-[#EDEDEF]">
          You need permission to view this page
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-white/55">
          Your session may have expired, or this area belongs to a different
          account type. Sign in again to continue.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/sign-in"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#5C53FE] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#6D64FF]"
          >
            <LogIn aria-hidden className="size-4" />
            Sign in
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] px-5 text-sm font-medium text-white/80 transition-colors hover:border-white/25 hover:text-white"
          >
            Back to home
          </Link>
        </div>
      </section>
    </main>
  )
}
