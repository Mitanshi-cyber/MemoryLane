import { Router } from 'express'
import { HttpError } from '../middleware/httpError.js'

export function createAiBookDraftRouter({ service }) {
  const router = Router()

  router.post('/memory-books/ai-draft', async (req, res) => {
    if (!req.user?.id) {
      throw new HttpError(401, 'UNAUTHENTICATED', 'Sign in to generate a Memory Book draft.')
    }
    const draft = await service({
      userId: req.user?.id,
      body: req.body,
    })
    res.json({ draft })
  })

  return router
}
