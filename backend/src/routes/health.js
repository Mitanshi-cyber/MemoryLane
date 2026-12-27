import { Router } from 'express'
import { config, googleOAuthEnabled } from '../config/env.js'
import { prisma } from '../config/prisma.js'

const router = Router()

router.get('/health', async (req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    res.json({
      status: 'ok',
      database: 'connected',
      googleOAuthEnabled,
    })
  } catch (error) {
    next(error)
  }
})

router.get('/config', (req, res) => {
  res.json({
    googleOAuthEnabled,
    apiOrigin: config.BETTER_AUTH_URL,
  })
})

export default router
