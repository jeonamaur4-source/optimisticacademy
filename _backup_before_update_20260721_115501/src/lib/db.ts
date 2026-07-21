import { PrismaClient } from '@prisma/client'

// Serverless-friendly Prisma client singleton.
// On Vercel/serverless, each function invocation may create a new PrismaClient
// instance which exhausts DB connections. We cache the client globally so the
// same instance is reused across hot reloads and function invocations.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    // Only log queries in development to avoid noise in production logs
    log: process.env.NODE_ENV === 'production' ? ['error'] : ['query', 'error'],
  })

// Always cache globally (both dev and prod) to prevent connection exhaustion
if (!globalForPrisma.prisma) {
  globalForPrisma.prisma = db
}
