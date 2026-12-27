import { Router } from 'express'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../middleware/httpError.js'
import { serializeCollection } from '../services/workspaceService.js'
import { collectionCreateSchema, collectionUpdateSchema } from '../validation.js'

const router = Router()

router.get('/collections', async (req, res) => {
  const collections = await prisma.collection.findMany({
    where: { userId: req.user.id },
    include: { _count: { select: { memories: true } } },
    orderBy: { createdAt: 'desc' },
  })
  res.json({ collections: collections.map(serializeCollection) })
})

router.post('/collections', async (req, res) => {
  const input = collectionCreateSchema.parse(req.body)
  const collection = await prisma.collection.create({
    data: { ...input, userId: req.user.id },
    include: { _count: { select: { memories: true } } },
  })
  res.status(201).json({ collection: serializeCollection(collection) })
})

router.patch('/collections/:collectionId', async (req, res) => {
  const input = collectionUpdateSchema.parse(req.body)
  if (Object.keys(input).length === 0) {
    throw new HttpError(400, 'EMPTY_UPDATE', 'Provide at least one field to update.')
  }

  const collection = await prisma.collection.update({
    where: {
      id_userId: { id: req.params.collectionId, userId: req.user.id },
    },
    data: input,
    include: { _count: { select: { memories: true } } },
  })
  res.json({ collection: serializeCollection(collection) })
})

router.delete('/collections/:collectionId', async (req, res) => {
  const collection = await prisma.collection.findFirst({
    where: { id: req.params.collectionId, userId: req.user.id },
    select: { id: true },
  })
  if (!collection) {
    throw new HttpError(404, 'COLLECTION_NOT_FOUND', 'Collection not found.')
  }

  await prisma.collection.delete({
    where: {
      id_userId: { id: collection.id, userId: req.user.id },
    },
  })
  res.status(204).end()
})

export default router
