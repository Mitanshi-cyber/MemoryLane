import { useState, useCallback, useMemo, useEffect, useRef } from 'react'
import { MemoryContext } from './memoryContextInstance'
import {
  INITIAL_USER,
  INITIAL_COLLECTIONS,
  INITIAL_GALLERY_MEDIA,
  INITIAL_MEMORIES,
  INITIAL_MEMORY_BOOKS,
  INITIAL_NOTIFICATIONS,
  BUNDLED_MEDIA_URLS,
  BUNDLED_COLLECTION_COVERS,
} from '../data/sampleData'
import {
  loadPersistedState,
  persistMemories,
  persistGalleryMedia,
  persistMemoryBooks,
  saveMediaBlob,
  getAllMediaBlobs,
} from '../services/storage'
import { generateMemoryBook } from '../utils/bookGenerator'

function hydrateInitialGallery() {
  const { galleryMedia } = loadPersistedState()
  if (!Array.isArray(galleryMedia) || galleryMedia.length === 0) {
    return INITIAL_GALLERY_MEDIA
  }

  // Restore static bundled asset URLs immediately; IndexedDB blobs hydrate asynchronously
  return galleryMedia.map((item) => ({
    ...item,
    url: item.isBundled ? BUNDLED_MEDIA_URLS[item.id] || null : null,
  }))
}

function hydrateInitialMemories() {
  const { memories } = loadPersistedState()
  if (!Array.isArray(memories) || memories.length === 0) {
    return INITIAL_MEMORIES
  }
  return memories
}

function hydrateInitialBooks() {
  const { memoryBooks } = loadPersistedState()
  if (!Array.isArray(memoryBooks)) {
    return INITIAL_MEMORY_BOOKS
  }
  return memoryBooks
}

export function MemoryProvider({ children }) {
  const [user, setUser] = useState(INITIAL_USER)
  const [collections] = useState(INITIAL_COLLECTIONS)
  const [rawMemories, setRawMemories] = useState(hydrateInitialMemories)
  const [galleryMedia, setGalleryMedia] = useState(hydrateInitialGallery)
  const [memoryBooks, setMemoryBooks] = useState(hydrateInitialBooks)
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [activeMemoryId, setActiveMemoryId] = useState(null)
  const [activeMemoryTab, setActiveMemoryTab] = useState('media') // 'media' | 'book'
  const [activeBookId, setActiveBookId] = useState(null)
  const [activeBookEditMode, setActiveBookEditMode] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const hasHydratedBlobsRef = useRef(false)

  // Hydrate uploaded original media Blobs from IndexedDB after refresh
  useEffect(() => {
    if (hasHydratedBlobsRef.current) return
    hasHydratedBlobsRef.current = true

    const blobKeys = galleryMedia
      .filter((item) => item.blobKey && !item.url)
      .map((item) => item.blobKey)

    if (blobKeys.length === 0) return

    let cancelled = false
    getAllMediaBlobs(blobKeys).then((blobMap) => {
      if (cancelled) return
      setGalleryMedia((prev) =>
        prev.map((item) => {
          if (item.blobKey && !item.url && blobMap[item.blobKey]) {
            return {
              ...item,
              url: URL.createObjectURL(blobMap[item.blobKey]),
            }
          }
          return item
        }),
      )
    })

    return () => {
      cancelled = true
    }
  }, [galleryMedia])

  // Persist the 3 independent stores separately
  useEffect(() => {
    persistMemories(rawMemories)
  }, [rawMemories])

  useEffect(() => {
    persistGalleryMedia(galleryMedia)
  }, [galleryMedia])

  useEffect(() => {
    persistMemoryBooks(memoryBooks)
  }, [memoryBooks])

  // Fast media lookup map by id
  const mediaById = useMemo(() => {
    const map = {}
    galleryMedia.forEach((item) => {
      map[item.id] = item
    })
    return map
  }, [galleryMedia])

  const resolveMedia = useCallback(
    (mediaId) => (mediaId ? mediaById[mediaId] || null : null),
    [mediaById],
  )

  // Hydrated memories view (keeps existing cards, gallery, timeline, search working seamlessly)
  const memories = useMemo(
    () =>
      rawMemories.map((memory) => {
        const resolvedMedia = (memory.mediaIds || [])
          .map((id) => mediaById[id])
          .filter(Boolean)

        const coverItem =
          (memory.coverMediaId && mediaById[memory.coverMediaId]) ||
          resolvedMedia.find((m) => m.type === 'image') ||
          resolvedMedia[0] ||
          null

        const fallbackCover =
          BUNDLED_COLLECTION_COVERS[memory.collectionId] ||
          BUNDLED_COLLECTION_COVERS['little-moments']

        return {
          ...memory,
          media: resolvedMedia,
          coverImage: coverItem?.url || fallbackCover,
        }
      }),
    [rawMemories, mediaById],
  )

  const activeMemory = useMemo(
    () => memories.find((m) => m.id === activeMemoryId) || null,
    [memories, activeMemoryId],
  )

  const activeBook = useMemo(
    () => memoryBooks.find((b) => b.id === activeBookId) || null,
    [memoryBooks, activeBookId],
  )

  const showToast = useCallback((message) => {
    setToastMessage(message)
    window.clearTimeout(window.__memoryLaneToastTimer)
    window.__memoryLaneToastTimer = window.setTimeout(() => {
      setToastMessage('')
    }, 3200)
  }, [])

  const openAddModal = useCallback(() => setIsAddModalOpen(true), [])
  const closeAddModal = useCallback(() => setIsAddModalOpen(false), [])

  const openMemoryDetail = useCallback((memory, initialTab = 'media') => {
    const id = typeof memory === 'string' ? memory : memory?.id || null
    setActiveMemoryId(id)
    setActiveMemoryTab(initialTab)
  }, [])

  const closeMemoryDetail = useCallback(() => {
    setActiveMemoryId(null)
    setActiveMemoryTab('media')
  }, [])

  const openMemoryBook = useCallback((bookId, editMode = false) => {
    setActiveBookId(bookId)
    setActiveBookEditMode(editMode)
  }, [])

  const closeMemoryBook = useCallback(() => {
    setActiveBookId(null)
    setActiveBookEditMode(false)
  }, [])

  // Helper to convert uploaded File objects into immutable galleryMedia records + IndexedDB Blobs
  const storeOriginalFiles = useCallback(async (memoryId, rawItemsOrFiles) => {
    const items = Array.from(rawItemsOrFiles || [])
    const createdRecords = []

    for (const entry of items) {
      const file = entry instanceof File || entry instanceof Blob ? entry : entry.file
      const isImage =
        (file?.type && file.type.startsWith('image/')) || entry?.type === 'image'
      const isVideo =
        (file?.type && file.type.startsWith('video/')) || entry?.type === 'video'

      if (!isImage && !isVideo) continue

      const id = `med-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      const blobKey = `blob-${id}`
      const url = file ? URL.createObjectURL(file) : entry.url

      if (file) {
        await saveMediaBlob(blobKey, file)
      }

      createdRecords.push({
        id,
        memoryId,
        type: isVideo ? 'video' : 'image',
        url,
        name: file?.name || entry?.name || 'Uploaded media',
        mimeType: file?.type || null,
        size: file?.size || entry?.size || null,
        blobKey: file ? blobKey : null,
        isBundled: false,
        createdAt: new Date().toISOString(),
      })
    }

    return createdRecords
  }, [])

  const addMemory = useCallback(
    async (payload) => {
      const memoryId = `mem-${Date.now()}`
      const uploadedRecords = await storeOriginalFiles(memoryId, payload.media || [])

      if (uploadedRecords.length > 0) {
        setGalleryMedia((prev) => [...prev, ...uploadedRecords])
      }

      const firstImage = uploadedRecords.find((m) => m.type === 'image')
      const coverMediaId = firstImage?.id || uploadedRecords[0]?.id || null

      const newMemory = {
        id: memoryId,
        title: payload.title,
        description: payload.description,
        date: payload.date,
        location: payload.location,
        category: payload.category || 'Everyday',
        collectionId: payload.collectionId || 'little-moments',
        tags: payload.tags || [],
        mediaIds: uploadedRecords.map((m) => m.id),
        coverMediaId,
        savedToGallery: true,
        createdAt: new Date().toISOString(),
        isRecent: true,
      }

      setRawMemories((prev) => [newMemory, ...prev])
      showToast(`Saved "${newMemory.title}" to your space`)
      return newMemory
    },
    [storeOriginalFiles, showToast],
  )

  const addMediaToMemory = useCallback(
    async (memoryId, files) => {
      const createdRecords = await storeOriginalFiles(memoryId, files)
      if (createdRecords.length === 0) return []

      setGalleryMedia((prev) => [...prev, ...createdRecords])

      const targetMemory = rawMemories.find((m) => m.id === memoryId)
      const updatedTitle = targetMemory?.title || ''
      const firstNewImage = createdRecords.find((item) => item.type === 'image')

      setRawMemories((prev) =>
        prev.map((memory) => {
          if (memory.id !== memoryId) return memory
          return {
            ...memory,
            mediaIds: [...(memory.mediaIds || []), ...createdRecords.map((m) => m.id)],
            coverMediaId: memory.coverMediaId || firstNewImage?.id || createdRecords[0]?.id || null,
            savedToGallery: true,
          }
        }),
      )

      const hasImage = createdRecords.some((m) => m.type === 'image')
      const hasVideo = createdRecords.some((m) => m.type === 'video')
      const noun =
        createdRecords.length === 1
          ? hasVideo
            ? 'video'
            : 'photo'
          : hasImage && hasVideo
            ? 'items'
            : hasVideo
              ? 'videos'
              : 'photos'

      showToast(
        updatedTitle
          ? `Added ${createdRecords.length} ${noun} to "${updatedTitle}"`
          : `Added ${createdRecords.length} ${noun}`,
      )

      return createdRecords
    },
    [rawMemories, storeOriginalFiles, showToast],
  )

  const getBookForMemory = useCallback(
    (memoryId) => memoryBooks.find((book) => book.memoryId === memoryId) || null,
    [memoryBooks],
  )

  const createBookForMemory = useCallback(
    (memoryId, openAfter = true) => {
      const existing = memoryBooks.find((book) => book.memoryId === memoryId)
      if (existing) {
        if (openAfter) {
          setActiveBookId(existing.id)
          setActiveBookEditMode(false)
        }
        return existing
      }

      const memory = memories.find((m) => m.id === memoryId)
      if (!memory) return null

      const newBook = generateMemoryBook(memory, memory.media || [])
      setMemoryBooks((prev) => [newBook, ...prev])
      showToast(`Created Memory Book "${newBook.title}"`)

      if (openAfter) {
        setActiveBookId(newBook.id)
        setActiveBookEditMode(false)
      }

      return newBook
    },
    [memoryBooks, memories, showToast],
  )

  const saveMemoryBook = useCallback(
    (updatedBook) => {
      const stamped = {
        ...updatedBook,
        updatedAt: new Date().toISOString(),
      }
      setMemoryBooks((prev) =>
        prev.map((book) => (book.id === stamped.id ? stamped : book)),
      )
      showToast(`Saved "${stamped.title}"`)
      return stamped
    },
    [showToast],
  )

  const deleteMemoryBook = useCallback(
    (bookId) => {
      // Only removes the book layout; original media in My Gallery stays untouched!
      setMemoryBooks((prev) => prev.filter((book) => book.id !== bookId))
      if (activeBookId === bookId) {
        setActiveBookId(null)
        setActiveBookEditMode(false)
      }
      showToast('Memory Book removed (original photos preserved in My Gallery)')
    },
    [activeBookId, showToast],
  )

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])

  const updateUser = useCallback(
    (updates) => {
      setUser((prev) => ({ ...prev, ...updates }))
      showToast('Profile preferences updated')
    },
    [showToast],
  )

  const stats = useMemo(() => {
    const addedCount = rawMemories.length - INITIAL_MEMORIES.length
    const addedAdventures = rawMemories
      .filter((m) => m.isRecent && (m.category === 'Trip' || m.collectionId === 'adventures'))
      .length

    return {
      totalMemories: 128 + addedCount,
      adventures: 12 + addedAdventures,
      memoryBooks: memoryBooks.length,
    }
  }, [rawMemories, memoryBooks.length])

  const getCollectionCount = useCallback(
    (collectionId) => {
      const col = collections.find((c) => c.id === collectionId)
      const baseCount = col?.baseCount || 0
      const liveAdded = rawMemories.filter(
        (m) => m.isRecent && m.collectionId === collectionId,
      ).length
      return baseCount + liveAdded
    },
    [collections, rawMemories],
  )

  const value = useMemo(
    () => ({
      user,
      updateUser,
      memories,
      galleryMedia,
      resolveMedia,
      collections,
      memoryBooks,
      notifications,
      stats,
      getCollectionCount,
      isAddModalOpen,
      openAddModal,
      closeAddModal,
      activeMemory,
      activeMemoryTab,
      setActiveMemoryTab,
      openMemoryDetail,
      closeMemoryDetail,
      activeBook,
      activeBookEditMode,
      setActiveBookEditMode,
      openMemoryBook,
      closeMemoryBook,
      getBookForMemory,
      createBookForMemory,
      saveMemoryBook,
      deleteMemoryBook,
      addMemory,
      addMediaToMemory,
      markAllNotificationsRead,
      toastMessage,
      showToast,
    }),
    [
      user,
      updateUser,
      memories,
      galleryMedia,
      resolveMedia,
      collections,
      memoryBooks,
      notifications,
      stats,
      getCollectionCount,
      isAddModalOpen,
      openAddModal,
      closeAddModal,
      activeMemory,
      activeMemoryTab,
      openMemoryDetail,
      closeMemoryDetail,
      activeBook,
      activeBookEditMode,
      openMemoryBook,
      closeMemoryBook,
      getBookForMemory,
      createBookForMemory,
      saveMemoryBook,
      deleteMemoryBook,
      addMemory,
      addMediaToMemory,
      markAllNotificationsRead,
      toastMessage,
      showToast,
    ],
  )

  return <MemoryContext.Provider value={value}>{children}</MemoryContext.Provider>
}
