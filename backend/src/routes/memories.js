import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { Router } from 'express'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../middleware/httpError.js'
import {
  getMediaType,
  removeUploadedFiles,
  uploadMemoryMedia,
} from '../middleware/uploads.js'
import {
  getStorageKey,
  removeStoredFiles,
} from '../services/mediaStorage.js'
import { memoryInclude, serializeMemory, serializeMedia } from '../services/workspaceService.js'
import { memoryCreateSchema, memoryUpdateSchema } from '../validation.js'

const router = Router()

async function findOwnedMemory(memoryId, userId) {
  const memory = await prisma.memory.findFirst({
    where: { id: memoryId, userId },
    include: memoryInclude,
  })
  if (!memory) throw new HttpError(404, 'MEMORY_NOT_FOUND', 'Memory not found.')
  return memory
}

async function validateCollection(collectionId, userId) {
  if (!collectionId) return
  const collection = await prisma.collection.findFirst({
    where: { id: collectionId, userId },
    select: { id: true },
  })
  if (!collection) {
    throw new HttpError(404, 'COLLECTION_NOT_FOUND', 'Collection not found.')
  }
}

router.get('/memories', async (req, res) => {
  const memories = await prisma.memory.findMany({
    where: { userId: req.user.id },
    include: memoryInclude,
    orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
  })
  res.json({ memories: memories.map(serializeMemory) })
})

router.post('/memories', async (req, res) => {
  const input = memoryCreateSchema.parse(req.body)
  await validateCollection(input.collectionId, req.user.id)

  const memory = await prisma.memory.create({
    data: {
      ...input,
      date: new Date(`${input.date}T00:00:00.000Z`),
      userId: req.user.id,
    },
    include: memoryInclude,
  })
  res.status(201).json({ memory: serializeMemory(memory) })
})

router.get('/memories/:memoryId', async (req, res) => {
  const memory = await findOwnedMemory(req.params.memoryId, req.user.id)
  res.json({ memory: serializeMemory(memory) })
})

router.patch('/memories/:memoryId', async (req, res) => {
  const input = memoryUpdateSchema.parse(req.body)
  if (Object.keys(input).length === 0) {
    throw new HttpError(400, 'EMPTY_UPDATE', 'Provide at least one field to update.')
  }
  await findOwnedMemory(req.params.memoryId, req.user.id)
  if (input.collectionId !== undefined) {
    await validateCollection(input.collectionId, req.user.id)
  }

  const data = { ...input }
  if (input.date) data.date = new Date(`${input.date}T00:00:00.000Z`)
  const memory = await prisma.memory.update({
    where: { id_userId: { id: req.params.memoryId, userId: req.user.id } },
    data,
    include: memoryInclude,
  })
  res.json({ memory: serializeMemory(memory) })
})

router.delete('/memories/:memoryId', async (req, res) => {
  const memory = await findOwnedMemory(req.params.memoryId, req.user.id)
  const storageKeys = memory.media.map((item) => item.storageKey)

  await prisma.memory.delete({
    where: { id_userId: { id: memory.id, userId: req.user.id } },
  })
  await removeStoredFiles(storageKeys)
  res.status(204).end()
})

router.post(
  '/memories/:memoryId/media',
  async (req, res, next) => {
    try {
      await findOwnedMemory(req.params.memoryId, req.user.id)
      next()
    } catch (error) {
      next(error)
    }
  },
  uploadMemoryMedia.array('media', 20),
  async (req, res) => {
    const files = req.files || []
    if (files.length === 0) {
      throw new HttpError(400, 'NO_MEDIA_FILES', 'Select at least one photo or video.')
    }

    try {
      const saved = await prisma.$transaction(async (transaction) => {
        const records = []
        for (const file of files) {
          const id = randomUUID()
          records.push(
            await transaction.media.create({
              data: {
                id,
                userId: req.user.id,
                memoryId: req.params.memoryId,
                fileUrl: `/api/media/${id}/file`,
                storageKey: getStorageKey(file.path),
                fileType: getMediaType(file.mimetype),
                mimeType: file.mimetype,
                originalFilename: path.basename(file.originalname).slice(0, 255),
                size: file.size,
              },
            }),
          )
        }

        const cover = records.find((item) => item.fileType === 'IMAGE')
        if (cover) {
          await transaction.memory.updateMany({
            where: {
              id: req.params.memoryId,
              userId: req.user.id,
              coverMediaId: null,
            },
            data: { coverMediaId: cover.id },
          })
        }
        return records
      })

      res.status(201).json({ media: saved.map(serializeMedia) })
    } catch (error) {
      try {
        await removeUploadedFiles(files)
      } catch (cleanupError) {
        throw new AggregateError(
          [error, cleanupError],
          'Media persistence failed and temporary files could not all be removed.',
        )
      }
      throw error
    }
  },
)

export default router
