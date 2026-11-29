import { APIError, betterAuth } from "better-auth"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

import { db, mongoClient } from "@/lib/db"

// Normalise the configured origin: `.env` files sometimes include an inline
// comment, and a trailing slash must not leak into the trusted origin list.
const configuredBaseURL = (
  process.env.BETTER_AUTH_URL ?? "http://localhost:3000"
)
  .split("#")[0]
  .trim()
  .replace(/\/+$/, "")

// Localhost, 127.0.0.1 and the LAN preview URL all serve the same app but are
// different browser origins. Trust them so sign-up/sign-in never fail with
// "Invalid origin" depending on how the app was opened.
const trustedOrigins = Array.from(
  new Set(
    [
      configuredBaseURL,
      "http://localhost:3000",
      "http://127.0.0.1:3000",
      "http://192.168.*.*:3000",
      ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS?.split(",") ?? []),
    ]
      .map((origin) => origin.trim())
      .filter(Boolean)
  )
)

export const auth = betterAuth({
  baseURL: configuredBaseURL,
  trustedOrigins,

  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: ["seeker", "recruiter", "admin"],
        input: true,
        defaultValue: "seeker",
      },
      // Set by the payments verification endpoint only — never writable from
      // sign-up, so a client can't grant itself premium.
      premium: {
        type: "boolean",
        input: false,
        defaultValue: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // The admin account is provisioned out-of-band. Never let the public
          // sign-up endpoint (or a crafted request) create another admin.
          if (user.role === "admin") {
            throw new APIError("FORBIDDEN", {
              message: "Admin accounts cannot be created through sign-up.",
            })
          }

          // Only the two public roles are accepted; anything else is a seeker.
          return {
            data: {
              ...user,
              role: user.role === "recruiter" ? "recruiter" : "seeker",
            },
          }
        },
      },
    },
  },
  // Register Google only when both credentials exist. Otherwise better-auth
  // logs a warning on every request/worker, and the provider could never work.
  socialProviders:
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {},
  database: mongodbAdapter(db, {
    client: mongoClient,
  }),
})
