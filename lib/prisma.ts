/**
 * Prisma 7 client with Neon serverless adapter
 * Uses the default @prisma/client from node_modules
 */
import { PrismaNeon } from '@prisma/adapter-neon'
import { PrismaClient } from '@prisma/client'

// Global singleton to prevent multiple instances in development
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

/**
 * Creates a new Prisma client with the Neon serverless adapter
 */
function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL

  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not set')
  }

  const adapter = new PrismaNeon({ connectionString })

  return new PrismaClient({ adapter })
}

// Export the singleton instance
export const prisma = globalForPrisma.prisma ?? createPrismaClient()

// Preserve singleton in development
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export default prisma
