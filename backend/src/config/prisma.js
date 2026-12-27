import { PrismaNeon } from '@prisma/adapter-neon'
import { PrismaClient } from '@prisma/client'
import { config } from './env.js'

const adapter = new PrismaNeon({ connectionString: config.DATABASE_URL })

export const prisma = new PrismaClient({ adapter })
