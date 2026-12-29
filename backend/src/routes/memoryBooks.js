import { Router } from 'express'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../middleware/httpError.js'
import { bookInclude, serializeBook } from '../services/workspaceService.js'
import { memoryBookSchema } from '../validation.js'

const router = Router()

async function assertReferencesOwned(transaction, userId, input, memoryId = input.memoryId) {
  if (memoryId) {
    const memory = await transaction.memory.findFirst({
      where: { id: memoryId, userId },
      select: { id: true },
    })
    if (!memory) throw new HttpError(404, 'MEMORY_NOT_FOUND', 'Memory not found.')
  }

  const mediaIds = new Set([
    ...(input.coverMediaId ? [input.coverMediaId] : []),
    ...(input.pages || []).flatMap((page) => page.mediaIds),
  ])
  if (mediaIds.size === 0) return

  const ownedMediaCount = await transaction.media.count({
    where: {
      userId,
      id: { in: [...mediaIds] },
      ...(memoryId ? { memoryId } : {}),
    },
  })
  if (ownedMediaCount !== mediaIds.size) {
    throw new HttpError(
      404,
      'MEDIA_NOT_FOUND',
      'One or more selected photos or videos are unavailable.',
    )
  }
}

async function replacePages(transaction, userId, memoryBookId, pages) {
  await transaction.bookPage.deleteMany({
    where: { userId, memoryBookId },
  })

  for (const page of pages) {
    const created = await transaction.bookPage.create({
      data: {
        userId,
        memoryBookId,
        pageNumber: page.pageNumber,
        layout: page.layout,
        content: page.content,
      },
    })

    if (page.mediaIds.length > 0) {
      await transaction.bookPageMedia.createMany({
        data: page.mediaIds.map((mediaId, position) => ({
          userId,
          bookPageId: created.id,
          mediaId,
          position,
        })),
      })
    }
  }
}

router.get('/memory-books', async (req, res) => {
  const books = await prisma.memoryBook.findMany({
    where: { userId: req.user.id },
    include: bookInclude,
    orderBy: { updatedAt: 'desc' },
  })
  res.json({ memoryBooks: books.map(serializeBook) })
})

router.post('/memory-books', async (req, res) => {
  const input = memoryBookSchema.parse(req.body)
  const book = await prisma.$transaction(async (transaction) => {
    await assertReferencesOwned(transaction, req.user.id, input)
    const created = await transaction.memoryBook.create({
      data: {
        userId: req.user.id,
        memoryId: input.memoryId || null,
        title: input.title,
        description: input.description,
        coverImage: input.coverImage || null,
        coverMediaId: input.coverMediaId || null,
        theme: input.theme,
        status: input.status,
      },
    })
    await replacePages(transaction, req.user.id, created.id, input.pages)
    return transaction.memoryBook.findUniqueOrThrow({
      where: { id_userId: { id: created.id, userId: req.user.id } },
      include: bookInclude,
    })
  })
  res.status(201).json({ memoryBook: serializeBook(book) })
})

router.patch('/memory-books/:bookId', async (req, res) => {
  const input = memoryBookSchema.partial().parse(req.body)
  if (Object.keys(input).length === 0) {
    throw new HttpError(400, 'EMPTY_UPDATE', 'Provide at least one field to update.')
  }

  const book = await prisma.$transaction(async (transaction) => {
    const existing = await transaction.memoryBook.findFirst({
      where: { id: req.params.bookId, userId: req.user.id },
      select: {
        id: true,
        memoryId: true,
        coverMediaId: true,
        pages: {
          select: {
            media: { select: { mediaId: true } },
          },
        },
      },
    })
    if (!existing) throw new HttpError(404, 'BOOK_NOT_FOUND', 'Memory Book not found.')

    const targetMemoryId =
      input.memoryId === null
        ? null
        : input.memoryId === undefined
          ? existing.memoryId
          : input.memoryId
    await assertReferencesOwned(
      transaction,
      req.user.id,
      {
        coverMediaId:
          input.coverMediaId === undefined ? existing.coverMediaId : input.coverMediaId,
        pages:
          input.pages ||
          existing.pages.map((page) => ({
            mediaIds: page.media.map((reference) => reference.mediaId),
          })),
      },
      targetMemoryId,
    )
    const data = {}
    for (const field of [
      'memoryId',
      'title',
      'description',
      'coverImage',
      'coverMediaId',
      'theme',
      'status',
    ]) {
      if (input[field] !== undefined) data[field] = input[field]
    }

    await transaction.memoryBook.update({
      where: { id_userId: { id: existing.id, userId: req.user.id } },
      data,
    })
    if (input.pages) {
      await replacePages(transaction, req.user.id, existing.id, input.pages)
    }

    return transaction.memoryBook.findUniqueOrThrow({
      where: { id_userId: { id: existing.id, userId: req.user.id } },
      include: bookInclude,
    })
  })
  res.json({ memoryBook: serializeBook(book) })
})

router.delete('/memory-books/:bookId', async (req, res) => {
  const book = await prisma.memoryBook.findFirst({
    where: { id: req.params.bookId, userId: req.user.id },
    select: { id: true },
  })
  if (!book) throw new HttpError(404, 'BOOK_NOT_FOUND', 'Memory Book not found.')

  await prisma.memoryBook.delete({
    where: { id_userId: { id: book.id, userId: req.user.id } },
  })
  res.status(204).end()
})

export default router
