import "server-only"

import { MongoClient } from "mongodb"

// One pooled Mongo connection shared by better-auth (user/session storage) and
// the payment code that flips the `premium` flag. Both apps in this repo use
// the same `hireloopdb` database, so updating it here is what the Express API
// reads back on its next request.
const uri = process.env.BETTER_AUTH_DB_URI as string

if (!uri) {
  throw new Error(
    "BETTER_AUTH_DB_URI is not set. Add it to .env (or your hosting provider's environment variables) — see .env.example."
  )
}

const globalForMongo = globalThis as unknown as {
  hireloopMongoClient?: MongoClient
}

const client = globalForMongo.hireloopMongoClient ?? new MongoClient(uri)

// Reuse the client across dev hot reloads instead of leaking a new pool.
if (process.env.NODE_ENV !== "production") {
  globalForMongo.hireloopMongoClient = client
}

export const db = client.db("hireloopdb")
export const mongoClient = client
