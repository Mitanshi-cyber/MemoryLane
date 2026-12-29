import { randomUUID } from 'node:crypto'
import { HttpError } from '../middleware/httpError.js'
import {
  aiBookDraftRequestSchema,
  aiBookGeneratedContentSchema,
} from '../validation.js'

const MAX_PHOTO_BYTES = 5 * 1024 * 1024
const MAX_TOTAL_PHOTO_BYTES = 15 * 1024 * 1024
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const LAYOUT_PHOTO_LIMITS = {
  cover: 1,
  'hero-story': 1,
  'polaroid-duo': 2,
  'collage-trio': 3,
  'split-journal': 1,
  notes: 0,
  closing: 1,
}

function providerError(error) {
  if (error instanceof HttpError) return error

  const status = Number(error?.status || error?.statusCode)
  if (error?.name === 'AbortError' || status === 408 || status === 504) {
    return new HttpError(
      504,
      'GEMINI_TIMEOUT',
      'Gemini took too long to respond. Please try again.',
    )
  }
  if (status === 429) {
    return new HttpError(
      503,
      'GEMINI_RATE_LIMITED',
      'Gemini is temporarily unavailable due to its usage limit. Please try again later.',
    )
  }
  if (status === 401 || status === 403) {
    return new HttpError(
      503,
      'GEMINI_CONFIGURATION_ERROR',
      'Gemini rejected the server configuration. Check the backend credentials and try again.',
    )
  }
  if (status === 400 || status === 404) {
    return new HttpError(
      503,
      'GEMINI_MODEL_UNAVAILABLE',
      'The configured Gemini model is unavailable for draft generation.',
    )
  }
  return new HttpError(
    502,
    'GEMINI_REQUEST_FAILED',
    'Gemini could not generate a draft. Please try again.',
  )
}

function parseGeneratedContent(raw) {
  let value
  try {
    value = typeof raw === 'string' ? JSON.parse(raw) : raw
  } catch {
    throw new HttpError(
      502,
      'GEMINI_INVALID_RESPONSE',
      'Gemini returned an unreadable draft. Please try again.',
    )
  }

  const parsed = aiBookGeneratedContentSchema.safeParse(value)
  if (!parsed.success) {
    throw new HttpError(
      502,
      'GEMINI_INVALID_RESPONSE',
      'Gemini returned a draft that could not be safely used. Please try again.',
    )
  }
  return parsed.data
}

function validateMediaReferences(content, selectedIds) {
  const selected = new Set(selectedIds)
  const included = new Set()
  for (const page of content.pages) {
    if (
      page.mediaIds.length > LAYOUT_PHOTO_LIMITS[page.layout] ||
      (page.layout === 'cover' && page.mediaIds.length !== 1)
    ) {
      throw new HttpError(
        502,
        'GEMINI_INVALID_RESPONSE',
        'Gemini returned a draft that could not be safely used. Please try again.',
      )
    }

    for (const mediaId of page.mediaIds) {
      if (!selected.has(mediaId) || included.has(mediaId)) {
        throw new HttpError(
          502,
          'GEMINI_INVALID_RESPONSE',
          'Gemini returned a draft that could not be safely used. Please try again.',
        )
      }
      included.add(mediaId)
    }

    const captionIds = new Set()
    for (const caption of page.captions) {
      if (!page.mediaIds.includes(caption.mediaId) || captionIds.has(caption.mediaId)) {
        throw new HttpError(
          502,
          'GEMINI_INVALID_RESPONSE',
          'Gemini returned a draft that could not be safely used. Please try again.',
        )
      }
      captionIds.add(caption.mediaId)
    }
  }

  if (included.size !== selected.size) {
    throw new HttpError(
      502,
      'GEMINI_INVALID_RESPONSE',
      'Gemini returned a draft that could not be safely used. Please try again.',
    )
  }
}

function buildDraft(content, memory, input, selectedMediaIds) {
  const dateStamp = input.date ?? ''
  const locationStamp = input.location ?? ''
  const pages = content.pages.map((page) => ({
    id: `draft-page-${randomUUID()}`,
    layout: page.layout,
    heading: page.heading,
    subtitle: page.subtitle,
    body: page.body,
    mediaIds: page.mediaIds,
    captions: Object.fromEntries(page.captions.map(({ mediaId, text }) => [mediaId, text])),
    dateStamp,
    locationStamp,
  }))
  const coverMediaId =
    pages.find((page) => page.layout === 'cover')?.mediaIds[0] ||
    pages.find((page) => page.mediaIds.length > 0)?.mediaIds[0] ||
    selectedMediaIds[0]

  const now = new Date().toISOString()
  return {
    id: `draft-${randomUUID()}`,
    memoryId: memory.id,
    title: content.title,
    subtitle: content.subtitle,
    theme: content.theme,
    coverMediaId,
    status: 'Draft',
    pages,
    createdAt: now,
    updatedAt: now,
    isUnsavedDraft: true,
  }
}

export function createAiBookDraftService({
  dataMode,
  apiKeyConfigured,
  loadMemory,
  loadMedia,
  readPhoto,
  generateContent,
  model,
}) {
  return async function generateAiBookDraft({ userId, body }) {
    if (!userId) {
      throw new HttpError(401, 'UNAUTHENTICATED', 'Sign in to generate a Memory Book draft.')
    }
    if (dataMode !== 'demo') {
      throw new HttpError(
        503,
        'GEMINI_DEMO_MODE_REQUIRED',
        'AI generation is disabled unless Gemini is configured for synthetic demo data.',
      )
    }
    if (!apiKeyConfigured) {
      throw new HttpError(
        503,
        'GEMINI_NOT_CONFIGURED',
        'Gemini is not configured. You can still create a Memory Book manually.',
      )
    }

    const input = aiBookDraftRequestSchema.parse(body)
    const memory = await loadMemory({ memoryId: input.memoryId, userId })
    if (!memory) {
      throw new HttpError(404, 'MEMORY_NOT_FOUND', 'Memory not found.')
    }

    const media = await loadMedia({
      mediaIds: input.mediaIds,
      memoryId: input.memoryId,
      userId,
    })
    const requestedIds = new Set(input.mediaIds)
    if (
      media.length !== input.mediaIds.length ||
      media.some(
        (item) =>
          !requestedIds.has(item.id) ||
          item.userId !== userId ||
          item.memoryId !== input.memoryId ||
          item.fileType !== 'IMAGE',
      )
    ) {
      throw new HttpError(
        404,
        'MEDIA_NOT_FOUND',
        'One or more selected photos are unavailable for this memory.',
      )
    }

    const mediaById = new Map(media.map((item) => [item.id, item]))
    const orderedMedia = input.mediaIds.map((mediaId) => mediaById.get(mediaId))
    const photos = []
    let totalBytes = 0
    const declaredTotalBytes = orderedMedia.reduce((total, item) => {
      if (!ALLOWED_MIME_TYPES.has(item.mimeType)) {
        throw new HttpError(
          415,
          'UNSUPPORTED_IMAGE_TYPE',
          'Select JPEG, PNG, or WebP photos for AI generation.',
        )
      }
      if (!Number.isInteger(item.size) || item.size < 1 || item.size > MAX_PHOTO_BYTES) {
        throw new HttpError(
          413,
          'PHOTO_SIZE_LIMIT',
          'Each selected photo must be 5 MB or smaller.',
        )
      }
      return total + item.size
    }, 0)
    if (declaredTotalBytes > MAX_TOTAL_PHOTO_BYTES) {
      throw new HttpError(
        413,
        'PHOTO_TOTAL_SIZE_LIMIT',
        'The selected photos must total 15 MB or less.',
      )
    }

    for (const item of orderedMedia) {
      const photo = await readPhoto(item)
      const bytes = Buffer.isBuffer(photo) ? photo : photo?.bytes
      if (!Buffer.isBuffer(bytes) || bytes.length < 1 || bytes.length > MAX_PHOTO_BYTES) {
        throw new HttpError(
          413,
          'PHOTO_SIZE_LIMIT',
          'Each selected photo must be 5 MB or smaller.',
        )
      }
      totalBytes += bytes.length
      if (totalBytes > MAX_TOTAL_PHOTO_BYTES) {
        throw new HttpError(
          413,
          'PHOTO_TOTAL_SIZE_LIMIT',
          'The selected photos must total 15 MB or less.',
        )
      }
      photos.push({ id: item.id, mimeType: item.mimeType, bytes })
    }

    const context = {
      title: input.title ?? '',
      date: input.date ?? '',
      location: input.location ?? '',
      notes: input.notes ?? '',
    }

    let rawContent
    try {
      rawContent = await generateContent({ model, context, photos })
    } catch (error) {
      throw providerError(error)
    }

    const content = parseGeneratedContent(rawContent)
    validateMediaReferences(content, input.mediaIds)
    return buildDraft(content, memory, input, input.mediaIds)
  }
}
