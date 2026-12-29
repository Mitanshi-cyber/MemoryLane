import assert from 'node:assert/strict'
import { test } from 'node:test'

process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test'
process.env.BETTER_AUTH_SECRET = 'test-secret-with-more-than-thirty-two-characters'
process.env.BETTER_AUTH_URL = 'http://localhost:3001'
process.env.GOOGLE_CLIENT_ID = ''
process.env.GOOGLE_CLIENT_SECRET = ''
process.env.GEMINI_API_KEY = ''
delete process.env.GEMINI_MODEL

const { getGeminiClient, isGeminiConfigured } = await import('../src/services/geminiClient.js')

test('reports missing Gemini configuration without constructing a client', () => {
  assert.equal(isGeminiConfigured(), false)
  assert.throws(() => getGeminiClient(), (error) => {
    assert.equal(error.status, 503)
    assert.equal(error.code, 'GEMINI_NOT_CONFIGURED')
    return true
  })
})
