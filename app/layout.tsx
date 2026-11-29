import type { Metadata } from "next"
import { Geist, Geist_Mono, Manrope, Space_Mono } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Navbar } from "@/components/layout/navbar"
import { RouteTitle } from "@/components/layout/route-title"
import { Toaster } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

// The tab title is owned by `RouteTitle` (see components/layout/route-title)
// so every route consistently reads `Hireloop | <route>`.
export const metadata: Metadata = {
  description:
    "HireLoop connects top talent with world-class companies. Browse curated roles and land your next job.",
}

// Minimal type system: Geist for body text, Manrope for headings
// (--font-heading) and Space Mono for badges (--font-badge).
const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" })

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-space-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        geist.variable,
        manrope.variable,
        spaceMono.variable
      )}
    >
      <body className="bg-[#0A0A0B]">
        <ThemeProvider>
          <RouteTitle />
          <Navbar />
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
