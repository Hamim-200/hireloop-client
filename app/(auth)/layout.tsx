import type { ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"

// Shared shell for the sign-in / sign-up pages: near-black canvas with a
// faint brand glow behind a centered auth card. Pages inside this group
// render the card contents only.
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-svh overflow-hidden bg-[#0A0A0B] text-white">
      {/* Faint ambient glow behind the card */}
      <div
        aria-hidden
        className="absolute top-1/3 left-1/2 h-[480px] w-[min(760px,120vw)] max-w-none -translate-x-1/2 rounded-full bg-[#5C53FE]/10 blur-[140px]"
      />

      <div className="relative z-10 mx-auto flex min-h-svh w-full max-w-lg flex-col items-center px-4 py-8 sm:px-6">
        <Link href="/" aria-label="HireLoop home" className="block shrink-0">
          <Image
            src="/logo.png"
            alt="HireLoop"
            width={840}
            height={270}
            priority
            className="h-8 w-auto"
          />
        </Link>

        <main className="mt-10 flex w-full flex-1 flex-col justify-center pb-10 sm:justify-start">
          {children}
        </main>
      </div>
    </div>
  )
}
