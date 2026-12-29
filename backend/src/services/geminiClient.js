import { GoogleGenAI } from '@google/genai'
import { config } from '../config/env.js'
import { HttpError } from '../middleware/httpError.js'

let client

export function isGeminiConfigured() {
  return Boolean(config.GEMINI_API_KEY)
}

export function getGeminiClient() {
  if (!isGeminiConfigured()) {
    throw new HttpError(
      503,
      'GEMINI_NOT_CONFIGURED',
      'AI book generation is unavailable until GEMINI_API_KEY is configured.',
    )
  }

  if (!client) {
    client = new GoogleGenAI({ apiKey: config.GEMINI_API_KEY })
  }

  return client
}
