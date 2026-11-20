import { redirect } from "next/navigation"

// Compatibility route: the real upgrade flow lives at /checkout.
export default function PaymentPage() {
  redirect("/checkout")
}
