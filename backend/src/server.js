import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { toNodeHandler } from 'better-auth/node'
import { auth } from './config/auth.js'
import { config } from './config/env.js'
import { prisma } from './config/prisma.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import { requireAuth } from './middleware/requireAuth.js'
import booksRouter from './routes/memoryBooks.js'
import collectionsRouter from './routes/collections.js'
import dashboardRouter from './routes/dashboard.js'
import healthRouter from './routes/health.js'
import mediaRouter from './routes/media.js'
import memoriesRouter from './routes/memories.js'

const app = express()

app.disable('x-powered-by')
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
)
app.use(
  cors({
    origin: config.FRONTEND_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
)

app.all('/api/auth/*splat', toNodeHandler(auth))
app.use(express.json({ limit: '1mb' }))
app.use('/api', healthRouter)
app.use('/api', requireAuth)
app.use('/api', dashboardRouter)
app.use('/api', memoriesRouter)
app.use('/api', mediaRouter)
app.use('/api', booksRouter)
app.use('/api', collectionsRouter)
app.use(notFoundHandler)
app.use(errorHandler)

const server = app.listen(config.PORT, () => {
  console.log(`MemoryLane API listening on http://localhost:${config.PORT}`)
  console.log(`Allowed frontend origin: ${config.FRONTEND_ORIGIN}`)
})

async function shutdown(signal) {
  console.log(`${signal} received; closing API server.`)
  server.close(async (error) => {
    try {
      await prisma.$disconnect()
    } catch (disconnectError) {
      console.error('Failed to disconnect Prisma cleanly.', disconnectError.message)
      process.exitCode = 1
    }

    if (error) {
      console.error('Failed to close the API server cleanly.', error.message)
      process.exitCode = 1
    }
  })
}

process.on('SIGINT', () => void shutdown('SIGINT'))
process.on('SIGTERM', () => void shutdown('SIGTERM'))
