import { config } from '../config/env.js'

function asDateOnly(date) {
  return date.toISOString().slice(0, 10)
}

export function serializeMedia(media) {
  return {
    id: media.id,
    memoryId: media.memoryId,
    type: media.fileType.toLowerCase(),
    url: `${config.BETTER_AUTH_URL}${media.fileUrl}`,
    name: media.originalFilename,
    mimeType: media.mimeType,
    size: media.size,
    createdAt: media.createdAt.toISOString(),
  }
}

export function serializeMemory(memory) {
  const media = (memory.media || []).map(serializeMedia)
  const cover = media.find((item) => item.id === memory.coverMediaId) || media[0] || null

  return {
    id: memory.id,
    title: memory.title,
    description: memory.description,
    date: asDateOnly(memory.date),
    location: memory.location,
    category: memory.category,
    collectionId: memory.collectionId,
    tags: memory.tags,
    mediaIds: media.map((item) => item.id),
    coverMediaId: cover?.id || null,
    coverImage: cover?.url || null,
    savedToGallery: media.length > 0,
    media,
    createdAt: memory.createdAt.toISOString(),
    isRecent: false,
  }
}

export function serializeBook(book) {
  return {
    id: book.id,
    memoryId: book.memoryId,
    title: book.title,
    subtitle: book.description,
    theme: book.theme,
    status: book.status,
    coverImage: book.coverImage,
    coverMediaId: book.coverMediaId,
    createdAt: book.createdAt.toISOString(),
    updatedAt: book.updatedAt.toISOString(),
    pages: (book.pages || []).map((page) => {
      const content =
        page.content && typeof page.content === 'object' && !Array.isArray(page.content)
          ? page.content
          : {}
      const mediaIds = (page.media || [])
        .sort((a, b) => a.position - b.position)
        .map((item) => item.mediaId)
      return {
        id: page.id,
        layout: page.layout,
        ...content,
        mediaIds,
      }
    }),
  }
}

export function serializeCollection(collection) {
  return {
    id: collection.id,
    name: collection.name,
    description: collection.description,
    icon: collection.icon,
    coverImage: collection.coverImage,
    dotColor: '#8A63D9',
    tintBg: '#EFE8FC',
    count: collection._count?.memories || 0,
  }
}

export const memoryInclude = {
  media: { orderBy: { createdAt: 'asc' } },
}

export const bookInclude = {
  pages: {
    orderBy: { pageNumber: 'asc' },
    include: { media: { orderBy: { position: 'asc' } } },
  },
}
