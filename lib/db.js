import { PrismaClient } from '@prisma/client'

// Cached on globalThis in dev so Next.js's Fast Refresh doesn't spawn a new
// PrismaClient (and a new connection pool) on every file save. In production
// this runs under PM2 cluster mode (2 instances) - each worker gets exactly
// one long-lived client, never a fresh one per request.
const globalForPrisma = globalThis

export const prisma = globalForPrisma.__prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.__prisma = prisma
}
