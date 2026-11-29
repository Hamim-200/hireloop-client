// Backwards-compatible entry point — the auth helpers now live in
// `lib/core/server.ts` (session-token aware, part 6). Existing pages import
// `requireRole` from here, so keep this re-export instead of touching them.
export { getSession, getToken, requireRole } from "@/lib/core/server"
