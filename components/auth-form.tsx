// The reference repo keeps the auth form at this root path; in this project it
// lives at `components/auth/auth-form.tsx` (same component). Re-exported so
// imports from either path resolve to one source of truth.
export * from "./auth/auth-form"
