import assert from 'node:assert/strict'
import { once } from 'node:events'
import express from 'express'
import { test } from 'node:test'
import { createAiBookDraftRouter } from '../src/routes/aiBookDrafts.js'
import { createAiBookDraftService } from '../src/services/aiBookDraftService.js'
import { generateMemoryBook } from '../../src/utils/bookGenerator.js'

const userId = 'user-1'
const memoryId = 'memory-1'
const mediaIds = ['photo-1', 'photo-2']
const requestBody = {
  memoryId,
  mediaIds: [...mediaIds],
  title: 'Test title',
  date: '2026-03-22',
  location: 'Fictional Bay',
  notes: 'A fictional test note.',
  syntheticDemoConfirmed: true,
}

function validContent() {
  return {
    title: 'A day by the bay',
    subtitle: 'A synthetic test memory',
    theme: 'warm-paper',
    pages: [
      {
        layout: 'polaroid-duo',
        subtitle: '',
        heading: '',
        body: '',
        mediaIds: [...mediaIds],
        captions: [],
      },
    ],
  }
}

function contentFor(photoIds, pages) {
  return {
    title: `A book with ${photoIds.length} photos`,
    subtitle: '',
    theme: 'lavender-dusk',
    pages,
  }
}

function photoPage(layout, ids, heading) {
  return {
    layout,
    subtitle: '',
    heading,
    body: '',
    mediaIds: ids,
    captions: ids.map((mediaId) => ({ mediaId, text: `Fictional view ${mediaId}` })),
  }
}

function createService(overrides = {}) {
  const calls = { memory: 0, media: 0, reads: 0, generate: 0, save: 0 }
  const service = createAiBookDraftService({
    dataMode: 'demo',
    apiKeyConfigured: true,
    model: 'test-model',
    loadMemory: async ({ memoryId: requestedMemoryId, userId: requestedUserId }) => {
      calls.memory += 1
      if (requestedMemoryId !== memoryId || requestedUserId !== userId) return null
      return {
        id: memoryId,
        title: 'Fictional Bay',
        date: new Date('2026-03-22T00:00:00.000Z'),
        location: 'Fictional Bay',
      }
    },
    loadMedia: async ({ mediaIds: requestedMediaIds, memoryId: requestedMemoryId, userId: requestedUserId }) => {
      calls.media += 1
      return requestedMediaIds.map((id) => ({
        id,
        userId: requestedUserId,
        memoryId: requestedMemoryId,
        fileType: 'IMAGE',
        mimeType: 'image/jpeg',
        size: 1,
      }))
    },
    readPhoto: async () => {
      calls.reads += 1
      return Buffer.from('x')
    },
    generateContent: async () => {
      calls.generate += 1
      return JSON.stringify(validContent())
    },
    createMemoryBook: async () => {
      calls.save += 1
    },
    ...overrides,
  })
  return { service, calls }
}

test('rejects unauthenticated draft requests at the HTTP route', async (t) => {
  let serviceCalled = false
  const app = express()
  app.use(express.json())
  app.use(
    '/api',
    createAiBookDraftRouter({
      service: async () => {
        serviceCalled = true
      },
    }),
  )
  app.use((error, req, res, _next) => {
    res.status(error.status || 500).json({ error: { code: error.code } })
  })
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise((resolve) => server.close(resolve)))

  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/memory-books/ai-draft`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody),
  })
  assert.equal(response.status, 401)
  assert.equal(serviceCalled, false)
})

test('rejects a memory that is not owned by the authenticated user', async () => {
  const { service, calls } = createService({
    loadMemory: async () => null,
  })
  await assert.rejects(
    service({ userId, body: requestBody }),
    (error) => error.status === 404 && error.code === 'MEMORY_NOT_FOUND',
  )
  assert.equal(calls.media, 0)
  assert.equal(calls.generate, 0)
})

test('rejects media from another user or memory', async () => {
  const { service, calls } = createService({
    loadMedia: async () => [
      {
        id: mediaIds[0],
        userId: 'another-user',
        memoryId,
        fileType: 'IMAGE',
        mimeType: 'image/jpeg',
        size: 1,
      },
      {
        id: mediaIds[1],
        userId,
        memoryId: 'another-memory',
        fileType: 'IMAGE',
        mimeType: 'image/jpeg',
        size: 1,
      },
    ],
  })
  await assert.rejects(
    service({ userId, body: requestBody }),
    (error) => error.status === 404 && error.code === 'MEDIA_NOT_FOUND',
  )
  assert.equal(calls.reads, 0)
  assert.equal(calls.generate, 0)
})

test('enforces photo count and byte limits before calling Gemini', async () => {
  const tooManyPhotos = createService()
  await assert.rejects(
    tooManyPhotos.service({
      userId,
      body: {
        ...requestBody,
        mediaIds: ['1', '2', '3', '4', '5', '6', '7', '8', '9'],
      },
    }),
    (error) => error.name === 'ZodError',
  )
  assert.equal(tooManyPhotos.calls.reads, 0)

  const oversizedPhoto = createService({
    loadMedia: async ({ mediaIds: requestedMediaIds, memoryId: requestedMemoryId, userId: requestedUserId }) =>
      requestedMediaIds.map((id) => ({
        id,
        userId: requestedUserId,
        memoryId: requestedMemoryId,
        fileType: 'IMAGE',
        mimeType: 'image/jpeg',
        size: 5 * 1024 * 1024 + 1,
      })),
  })
  await assert.rejects(
    oversizedPhoto.service({ userId, body: requestBody }),
    (error) => error.status === 413 && error.code === 'PHOTO_SIZE_LIMIT',
  )
  assert.equal(oversizedPhoto.calls.reads, 0)

  const fourPhotos = ['photo-1', 'photo-2', 'photo-3', 'photo-4']
  const oversizedSelection = createService({
    loadMedia: async ({ mediaIds: requestedMediaIds, memoryId: requestedMemoryId, userId: requestedUserId }) =>
      requestedMediaIds.map((id) => ({
        id,
        userId: requestedUserId,
        memoryId: requestedMemoryId,
        fileType: 'IMAGE',
        mimeType: 'image/jpeg',
        size: 5 * 1024 * 1024,
      })),
  })
  await assert.rejects(
    oversizedSelection.service({
      userId,
      body: { ...requestBody, mediaIds: fourPhotos },
    }),
    (error) => error.status === 413 && error.code === 'PHOTO_TOTAL_SIZE_LIMIT',
  )
  assert.equal(oversizedSelection.calls.reads, 0)
  assert.equal(oversizedSelection.calls.generate, 0)
})

test('fails closed when Gemini demo mode is disabled or its key is missing', async () => {
  const disabled = createService({ dataMode: 'disabled' })
  await assert.rejects(
    disabled.service({ userId, body: requestBody }),
    (error) => error.status === 503 && error.code === 'GEMINI_DEMO_MODE_REQUIRED',
  )
  assert.equal(disabled.calls.memory, 0)

  const unconfigured = createService({ apiKeyConfigured: false })
  await assert.rejects(
    unconfigured.service({ userId, body: requestBody }),
    (error) => error.status === 503 && error.code === 'GEMINI_NOT_CONFIGURED',
  )
  assert.equal(unconfigured.calls.memory, 0)
})

test('rejects missing explicit synthetic-data confirmation', async () => {
  const { service, calls } = createService()
  const unconfirmedBody = { ...requestBody }
  delete unconfirmedBody.syntheticDemoConfirmed
  await assert.rejects(
    service({ userId, body: unconfirmedBody }),
    (error) => error.name === 'ZodError',
  )
  assert.equal(calls.memory, 0)
})

test('rejects malformed or out-of-scope generated JSON', async () => {
  const malformed = createService({ generateContent: async () => '{not json' })
  await assert.rejects(
    malformed.service({ userId, body: requestBody }),
    (error) => error.status === 502 && error.code === 'GEMINI_INVALID_RESPONSE',
  )

  const foreignPhoto = validContent()
  foreignPhoto.pages[0].mediaIds[1] = 'not-selected'
  const invalidReferences = createService({
    generateContent: async () => JSON.stringify(foreignPhoto),
  })
  await assert.rejects(
    invalidReferences.service({ userId, body: requestBody }),
    (error) => error.status === 502 && error.code === 'GEMINI_INVALID_RESPONSE',
  )
})

test('converts Gemini provider failures into safe client errors', async () => {
  const { service } = createService({
    generateContent: async () => {
      throw Object.assign(new Error('provider response must not be exposed'), { status: 429 })
    },
  })
  await assert.rejects(
    service({ userId, body: requestBody }),
    (error) =>
      error.status === 503 &&
      error.code === 'GEMINI_RATE_LIMITED' &&
      !error.message.includes('provider response'),
  )
})

test('returns an editable unsaved draft without persisting a MemoryBook', async () => {
  const { service, calls } = createService()
  const draft = await service({ userId, body: requestBody })

  assert.equal(draft.isUnsavedDraft, true)
  assert.equal(draft.memoryId, memoryId)
  assert.equal(draft.coverMediaId, mediaIds[0])
  assert.equal(draft.pages.length, 1)
  assert.equal(draft.pages[0].layout, 'polaroid-duo')
  assert.deepEqual(draft.pages[0].mediaIds, mediaIds)
  assert.equal(calls.generate, 1)
  assert.equal(calls.save, 0)
})

test('preserves a short three-photo generated layout without adding template pages', async () => {
  const selectedIds = ['photo-a', 'photo-b', 'photo-c']
  let generatedRequest
  const content = contentFor(selectedIds, [
    photoPage('collage-trio', selectedIds, 'Three selected views'),
  ])
  const { service } = createService({
    loadMedia: async ({ mediaIds: requestedMediaIds, memoryId: requestedMemoryId, userId: requestedUserId }) =>
      requestedMediaIds.map((id) => ({
        id,
        userId: requestedUserId,
        memoryId: requestedMemoryId,
        fileType: 'IMAGE',
        mimeType: 'image/jpeg',
        size: 1,
      })),
    generateContent: async (request) => {
      generatedRequest = request
      return JSON.stringify(content)
    },
  })

  const draft = await service({
    userId,
    body: { ...requestBody, mediaIds: selectedIds },
  })
  assert.equal(generatedRequest.photos.length, 3)
  assert.deepEqual(generatedRequest.photos.map((photo) => photo.id), selectedIds)
  assert.equal(draft.pages.length, 1)
  assert.equal(draft.pages[0].layout, 'collage-trio')
  assert.equal(draft.pages[0].heading, 'Three selected views')
  assert.deepEqual(draft.pages[0].mediaIds, selectedIds)
})

test('preserves a longer eight-photo generated page structure and varied layouts', async () => {
  const selectedIds = Array.from({ length: 8 }, (_, index) => `photo-${index + 1}`)
  const layouts = [
    photoPage('cover', [selectedIds[0]], 'Opening'),
    photoPage('collage-trio', selectedIds.slice(1, 4), 'The first group'),
    photoPage('polaroid-duo', selectedIds.slice(4, 6), 'Paired frames'),
    photoPage('split-journal', selectedIds.slice(6, 7), 'A longer story'),
    photoPage('hero-story', selectedIds.slice(7), 'Last photo'),
  ]
  const { service } = createService({
    loadMedia: async ({ mediaIds: requestedMediaIds, memoryId: requestedMemoryId, userId: requestedUserId }) =>
      requestedMediaIds.map((id) => ({
        id,
        userId: requestedUserId,
        memoryId: requestedMemoryId,
        fileType: 'IMAGE',
        mimeType: 'image/jpeg',
        size: 1,
      })),
    generateContent: async () => JSON.stringify(contentFor(selectedIds, layouts)),
  })

  const draft = await service({
    userId,
    body: { ...requestBody, mediaIds: selectedIds },
  })
  assert.equal(draft.pages.length, 5)
  assert.deepEqual(draft.pages.map((page) => page.layout), [
    'cover',
    'collage-trio',
    'polaroid-duo',
    'split-journal',
    'hero-story',
  ])
  assert.deepEqual(draft.pages.flatMap((page) => page.mediaIds), selectedIds)
  assert.equal(draft.pages[3].heading, 'A longer story')
})

test('passes optional notes to Gemini without creating note pages itself', async () => {
  const selectedIds = [...mediaIds]
  const notesPage = {
    layout: 'notes',
    subtitle: '',
    heading: 'Provided note',
    body: 'A fictional line supplied by the user.',
    mediaIds: [],
    captions: [],
  }
  const photoPageContent = validContent().pages[0]
  let notesRequest
  const withNotes = createService({
    generateContent: async (request) => {
      notesRequest = request
      return JSON.stringify(
        contentFor(selectedIds, [photoPageContent, notesPage]),
      )
    },
  })
  const withNotesDraft = await withNotes.service({ userId, body: requestBody })
  assert.equal(notesRequest.context.notes, requestBody.notes)
  assert.equal(withNotesDraft.pages.length, 2)
  assert.equal(withNotesDraft.pages[1].body, notesPage.body)

  const withoutNotes = createService({
    generateContent: async () => JSON.stringify(contentFor(selectedIds, [photoPageContent])),
  })
  const withoutNotesDraft = await withoutNotes.service({
    userId,
    body: { ...requestBody, notes: '' },
  })
  assert.equal(withoutNotesDraft.pages.length, 1)
  assert.equal(withoutNotesDraft.pages[0].layout, 'polaroid-duo')
})

test('manual book generation remains available without invented text', () => {
  const book = generateMemoryBook(
    {
      id: memoryId,
      title: 'A private title',
      description: '',
      date: '2026-03-22',
      location: '',
      category: 'Everyday',
    },
    [{ id: mediaIds[0], type: 'image', name: 'photo.jpg' }],
  )

  assert.equal(book.pages[0].mediaIds[0], mediaIds[0])
  assert.equal(book.pages[1].captions[mediaIds[0]], undefined)
  assert.equal(book.pages.some((page) => page.body.includes('?')), false)
  assert.equal(book.pages.some((page) => /write|what made|future self/i.test(page.body)), false)
})
