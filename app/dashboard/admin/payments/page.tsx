// Admin payments overview - verified Stripe checkouts recorded by the
// payments endpoints. Reached from the admin sidebar's Payments item.

import { PageContainer, PageHeader } from "@/components/dashboard/page-shell"
import { Pill } from "@/components/shared/pill"
import { getPayments } from "@/lib/api/payments-server"
import { requireRole } from "@/lib/dashboard"
import { formatDeadline } from "@/lib/formatters"
import { cn } from "@/lib/utils"

const cardShadow =
  "shadow-[0_1px_2px_rgba(0,0,0,0.35)] shadow-[inset_0_1px_rgba(255,255,255,0.035)]"

const headerCellClass =
  "px-3 py-3 text-[11px] font-medium tracking-wide text-[#6E6E78] uppercase"

const formatAmount = (amountTotal: number | null, currency: string | null) => {
  if (amountTotal === null) return "—"
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: (currency ?? "usd").toUpperCase(),
  }).format(amountTotal / 100)
}

export default async function AdminPaymentsPage() {
  await requireRole("admin")

  const payments = await getPayments()

  const paid = payments.filter((payment) => payment.paymentStatus === "paid")
  const revenue = paid.reduce(
    (total, payment) => total + (payment.amountTotal ?? 0),
    0
  )
  const customers = new Set(payments.map((payment) => payment.email)).size

  const stats = [
    {
      label: "Verified payments",
      value: String(payments.length),
    },
    {
      label: "Paid revenue",
      value: formatAmount(revenue, "usd"),
    },
    { label: "Customers", value: String(customers) },
    {
      label: "Pro upgrades",
      value: String(paid.length),
    },
  ]

  return (
    <PageContainer width="wide">
      <PageHeader
        title="Payments"
        subtitle="Stripe checkouts verified by HireLoop, with the customer and amount for each upgrade."
      />

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value }) => (
          <div key={label} className={cn("surface-card px-5 py-4", cardShadow)}>
            <dt className="text-[13px] text-white/50">{label}</dt>
            <dd className="mt-2 text-[26px] leading-8 font-semibold text-[#EDEDEF]">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <section
        className={cn(
          "mt-6 overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]",
          cardShadow
        )}
      >
        {payments.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <p className="font-heading text-lg font-semibold text-white">
              No payments yet
            </p>
            <p className="max-w-sm text-sm text-white/60">
              Verified Stripe checkouts will appear here after a seeker upgrades
              to Hireloop Pro.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-3xl table-fixed text-left">
              <colgroup>
                <col className="w-[30%]" />
                <col className="w-[14%]" />
                <col className="w-[14%]" />
                <col className="w-[18%]" />
                <col />
              </colgroup>

              <thead>
                <tr className="border-b border-white/10 bg-white/[0.02]">
                  <th scope="col" className={headerCellClass}>
                    Customer
                  </th>
                  <th scope="col" className={headerCellClass}>
                    Amount
                  </th>
                  <th scope="col" className={headerCellClass}>
                    Status
                  </th>
                  <th scope="col" className={headerCellClass}>
                    Paid on
                  </th>
                  <th scope="col" className={headerCellClass}>
                    Session
                  </th>
                </tr>
              </thead>

              <tbody>
                {payments.map((payment) => (
                  <tr
                    key={payment.sessionId}
                    className="border-b border-white/5 transition-colors last:border-b-0 hover:bg-white/[0.03]"
                  >
                    <td className="px-3 py-3.5">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          aria-hidden
                          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#222228] text-xs font-semibold text-[#EDEDEF]"
                        >
                          {payment.email.charAt(0).toUpperCase()}
                        </span>
                        <span className="truncate text-[13px] font-medium text-[#EDEDEF]">
                          {payment.email}
                        </span>
                      </div>
                    </td>

                    <td className="px-3 py-3.5 text-[13px] font-medium text-[#EDEDEF]">
                      {formatAmount(payment.amountTotal, payment.currency)}
                    </td>

                    <td className="px-3 py-3.5">
                      <Pill
                        label={
                          payment.paymentStatus === "paid"
                            ? "Paid"
                            : payment.paymentStatus
                        }
                        color={
                          payment.paymentStatus === "paid"
                            ? "#22C55E"
                            : "#F59E0B"
                        }
                      />
                    </td>

                    <td className="px-3 py-3.5 text-[13px] whitespace-nowrap text-[#A0A0AB]">
                      {payment.paymentDate
                        ? formatDeadline(payment.paymentDate)
                        : "—"}
                    </td>

                    <td className="px-3 py-3.5">
                      <span
                        className="block truncate font-mono text-xs text-white/40"
                        title={payment.sessionId}
                      >
                        {payment.sessionId
                          ? `${payment.sessionId.slice(0, 18)}…`
                          : "—"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </PageContainer>
  )
}
