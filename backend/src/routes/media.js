import fs from 'node:fs/promises'
import { Router } from 'express'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../middleware/httpError.js'
import { resolveStorageKey } from '../services/mediaStorage.js'
import { serializeMedia } from '../services/workspaceService.js'

const router = Router()

router.get('/media', async (req, res) => {
  const media = await prisma.media.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
  })
  res.json({ media: media.map(serializeMedia) })
})

router.get('/media/:mediaId/file', async (req, res, next) => {
  const media = await prisma.media.findFirst({
    where: { id: req.params.mediaId, userId: req.user.id },
    select: {
      storageKey: true,
      mimeType: true,
      originalFilename: true,
    },
  })
  if (!media) throw new HttpError(404, 'MEDIA_NOT_FOUND', 'Media file not found.')

  const filePath = resolveStorageKey(media.storageKey)
  try {
    await fs.access(filePath)
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new HttpError(404, 'MEDIA_FILE_NOT_FOUND', 'The media file is unavailable.')
    }
    throw error
  }

  const filename = encodeURIComponent(media.originalFilename)
  res.set({
    'Content-Type': media.mimeType,
    'Content-Disposition': `inline; filename*=UTF-8''${filename}`,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'private, no-store',
  })
  res.sendFile(filePath, (error) => {
    if (error) next(error)
  })
})

export default router
