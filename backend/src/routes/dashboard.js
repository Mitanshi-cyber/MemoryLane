import { Router } from 'express'
import { prisma } from '../config/prisma.js'
import {
  bookInclude,
  memoryInclude,
  serializeBook,
  serializeCollection,
  serializeMedia,
  serializeMemory,
} from '../services/workspaceService.js'

const router = Router()

router.get('/bootstrap', async (req, res) => {
  const userId = req.user.id
  const [memories, media, memoryBooks, collections, totalMemories, adventures, bookCount] =
    await Promise.all([
      prisma.memory.findMany({
        where: { userId },
        include: memoryInclude,
        orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
      }),
      prisma.media.findMany({
        where: { userId },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.memoryBook.findMany({
        where: { userId },
        include: bookInclude,
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.collection.findMany({
        where: { userId },
        include: { _count: { select: { memories: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.memory.count({ where: { userId } }),
      prisma.memory.count({ where: { userId, category: 'Trip' } }),
      prisma.memoryBook.count({ where: { userId } }),
    ])

  res.json({
    memories: memories.map(serializeMemory),
    media: media.map(serializeMedia),
    memoryBooks: memoryBooks.map(serializeBook),
    collections: collections.map(serializeCollection),
    stats: {
      totalMemories,
      adventures,
      memoryBooks: bookCount,
    },
  })
})

router.get('/dashboard', async (req, res) => {
  const userId = req.user.id
  const [totalMemories, adventures, memoryBooks, recentMemories] = await Promise.all([
    prisma.memory.count({ where: { userId } }),
    prisma.memory.count({ where: { userId, category: 'Trip' } }),
    prisma.memoryBook.count({ where: { userId } }),
    prisma.memory.findMany({
      where: { userId },
      include: memoryInclude,
      orderBy: [{ createdAt: 'desc' }],
      take: 3,
    }),
  ])

  res.json({
    stats: { totalMemories, adventures, memoryBooks },
    recentMemories: recentMemories.map(serializeMemory),
  })
})

export default router
