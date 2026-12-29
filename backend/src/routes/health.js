import { Router } from 'express'
import { config, googleOAuthEnabled } from '../config/env.js'
import { prisma } from '../config/prisma.js'
import { isGeminiConfigured } from '../services/geminiClient.js'

const router = Router()

router.get('/health', async (req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    res.json({
      status: 'ok',
      database: 'connected',
      googleOAuthEnabled,
      geminiConfigured: isGeminiConfigured(),
      geminiDemoEnabled: config.GEMINI_DATA_MODE === 'demo',
    })
  } catch (error) {
    next(error)
  }
})

router.get('/config', (req, res) => {
  res.json({
    googleOAuthEnabled,
    geminiConfigured: isGeminiConfigured(),
    geminiDemoEnabled: config.GEMINI_DATA_MODE === 'demo',
    apiOrigin: config.BETTER_AUTH_URL,
  })
})

export default router
