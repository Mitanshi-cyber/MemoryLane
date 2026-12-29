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
import { apiRequest, createMediaFormData } from '../services/api'
import { authClient } from '../services/authClient'

const LOCAL_PREVIEW_USER = {
  name: 'Friend',
  fullName: 'Local preview',
  email: '',
  initials: 'LP',
  avatar: null,
}

function hydrateInitialGallery(userId, demoMode) {
  const { galleryMedia } = loadPersistedState(userId)
  if (!Array.isArray(galleryMedia)) {
    return demoMode ? INITIAL_GALLERY_MEDIA : []
  }

  return galleryMedia.map((item) => ({
    ...item,
    url: item.isBundled && demoMode ? BUNDLED_MEDIA_URLS[item.id] || null : null,
  }))
}

function hydrateInitialMemories(userId, demoMode) {
  const { memories } = loadPersistedState(userId)
  return Array.isArray(memories) ? memories : demoMode ? INITIAL_MEMORIES : []
}

function hydrateInitialBooks(userId, demoMode) {
  const { memoryBooks } = loadPersistedState(userId)
  if (!Array.isArray(memoryBooks)) {
    return demoMode ? INITIAL_MEMORY_BOOKS : []
  }
  return memoryBooks
}

export function MemoryProvider({
  children,
  userId = 'local-preview',
  sessionUser = null,
  demoMode = false,
}) {
  const storageUserId = demoMode ? 'demo' : userId
  const isRemote = Boolean(userId && userId !== 'local-preview' && !demoMode)
  const initialUser = demoMode
    ? INITIAL_USER
    : isRemote
      ? {
          name: sessionUser?.name?.trim().split(/\s+/)[0] || 'Friend',
          fullName: sessionUser?.name || '',
          email: sessionUser?.email || '',
          initials: (sessionUser?.name || 'U').slice(0, 2).toUpperCase(),
          avatar: sessionUser?.image || null,
        }
      : LOCAL_PREVIEW_USER
  const [user, setUser] = useState(initialUser)
  const [collections, setCollections] = useState(demoMode ? INITIAL_COLLECTIONS : [])
  const [rawMemories, setRawMemories] = useState(() =>
    isRemote ? [] : hydrateInitialMemories(storageUserId, demoMode),
  )
  const [galleryMedia, setGalleryMedia] = useState(() =>
    isRemote ? [] : hydrateInitialGallery(storageUserId, demoMode),
  )
  const [memoryBooks, setMemoryBooks] = useState(() =>
    isRemote ? [] : hydrateInitialBooks(storageUserId, demoMode),
  )
  const [notifications, setNotifications] = useState(
    demoMode ? INITIAL_NOTIFICATIONS : [],
  )
  const [remoteStats, setRemoteStats] = useState({
    totalMemories: 0,
    adventures: 0,
    memoryBooks: 0,
  })
  const [isLoading, setIsLoading] = useState(isRemote)
  const [dataError, setDataError] = useState('')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [activeMemoryId, setActiveMemoryId] = useState(null)
  const [activeMemoryTab, setActiveMemoryTab] = useState('media') // 'media' | 'book'
  const [activeBookId, setActiveBookId] = useState(null)
  const [activeBookDraft, setActiveBookDraft] = useState(null)
  const [activeBookEditMode, setActiveBookEditMode] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const hasHydratedBlobsRef = useRef(false)

  const applyWorkspace = useCallback((workspace) => {
    setRawMemories(workspace.memories)
    setGalleryMedia(workspace.media)
    setMemoryBooks(workspace.memoryBooks)
    setCollections(workspace.collections)
    setRemoteStats(workspace.stats)
    setDataError('')
  }, [])

  const refreshWorkspace = useCallback(async () => {
    try {
      const workspace = await apiRequest('/api/bootstrap')
      applyWorkspace(workspace)
      return workspace
    } catch (error) {
      setDataError(error.message)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [applyWorkspace])

  const retryWorkspace = useCallback(() => {
    setIsLoading(true)
    refreshWorkspace()
  }, [refreshWorkspace])

  useEffect(() => {
    if (!isRemote) return

    let active = true
    apiRequest('/api/bootstrap')
      .then((workspace) => {
        if (active) applyWorkspace(workspace)
      })
      .catch((error) => {
        if (active) setDataError(error.message)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [applyWorkspace, isRemote, userId])

  // Hydrate uploaded original media Blobs from IndexedDB after refresh
  useEffect(() => {
    if (isRemote) return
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
  }, [galleryMedia, isRemote])

  // Persist the 3 independent stores separately
  useEffect(() => {
    if (isRemote) return
    persistMemories(storageUserId, rawMemories)
  }, [isRemote, rawMemories, storageUserId])

  useEffect(() => {
    if (isRemote) return
    persistGalleryMedia(storageUserId, galleryMedia)
  }, [galleryMedia, isRemote, storageUserId])

  useEffect(() => {
    if (isRemote) return
    persistMemoryBooks(storageUserId, memoryBooks)
  }, [isRemote, memoryBooks, storageUserId])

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

        const fallbackCover = demoMode
          ? BUNDLED_COLLECTION_COVERS[memory.collectionId] ||
            BUNDLED_COLLECTION_COVERS['little-moments']
          : null

        return {
          ...memory,
          media: resolvedMedia,
          coverImage: coverItem?.url || memory.coverImage || fallbackCover,
        }
      }),
    [demoMode, rawMemories, mediaById],
  )

  const activeMemory = useMemo(
    () => memories.find((m) => m.id === activeMemoryId) || null,
    [memories, activeMemoryId],
  )

  const activeBook = useMemo(
    () => activeBookDraft || memoryBooks.find((b) => b.id === activeBookId) || null,
    [activeBookDraft, memoryBooks, activeBookId],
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
    setActiveBookDraft(null)
    setActiveBookId(bookId)
    setActiveBookEditMode(editMode)
  }, [])

  const openMemoryBookDraft = useCallback((draft) => {
    setActiveBookDraft(structuredClone(draft))
    setActiveBookId(draft.id)
    setActiveBookEditMode(false)
  }, [])

  const closeMemoryBook = useCallback(() => {
    setActiveBookDraft(null)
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
      const blobKey = `blob-${storageUserId}-${id}`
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
  }, [storageUserId])

  const addMemory = useCallback(
    async (payload) => {
      if (isRemote) {
        const { memory: createdMemory } = await apiRequest('/api/memories', {
          method: 'POST',
          body: JSON.stringify({
            title: payload.title,
            description: payload.description || '',
            date: payload.date,
            location: payload.location || '',
            category: payload.category || 'Everyday',
            collectionId: payload.collectionId || null,
            tags: payload.tags || [],
          }),
        })

        const files = Array.from(payload.media || [])
          .map((item) => item?.file || item)
          .filter((file) => typeof Blob !== 'undefined' && file instanceof Blob)
        let newMemory = createdMemory

        if (files.length > 0) {
          try {
            const { media } = await apiRequest(
              `/api/memories/${createdMemory.id}/media`,
              { method: 'POST', body: createMediaFormData(files) },
            )
            const firstImage = media.find((item) => item.type === 'image')
            newMemory = {
              ...createdMemory,
              media,
              mediaIds: media.map((item) => item.id),
              coverMediaId: firstImage?.id || media[0]?.id || null,
              coverImage: firstImage?.url || media[0]?.url || null,
              savedToGallery: media.length > 0,
              isRecent: true,
            }
            setGalleryMedia((prev) => [...prev, ...media])
          } catch (error) {
            try {
              await apiRequest(`/api/memories/${createdMemory.id}`, { method: 'DELETE' })
            } catch (cleanupError) {
              throw new Error(
                `${error.message} The empty memory could not be removed: ${cleanupError.message}`,
              )
            }
            throw error
          }
        }

        setRawMemories((prev) => [newMemory, ...prev])
        setRemoteStats((prev) => ({
          ...prev,
          totalMemories: prev.totalMemories + 1,
          adventures:
            prev.adventures + (newMemory.category === 'Trip' ? 1 : 0),
        }))
        showToast(`Saved "${newMemory.title}" to your space`)
        return newMemory
      }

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
        collectionId: payload.collectionId || null,
        tags: payload.tags || [],
        mediaIds: uploadedRecords.map((m) => m.id),
        coverMediaId,
        savedToGallery: uploadedRecords.length > 0,
        createdAt: new Date().toISOString(),
        isRecent: true,
      }

      setRawMemories((prev) => [newMemory, ...prev])
      showToast(`Saved "${newMemory.title}" to your space`)
      return newMemory
    },
    [isRemote, showToast, storeOriginalFiles],
  )

  const addMediaToMemory = useCallback(
    async (memoryId, files) => {
      if (isRemote) {
        const selectedFiles = Array.from(files || []).filter(
          (file) => typeof Blob !== 'undefined' && file instanceof Blob,
        )
        if (selectedFiles.length === 0) return []

        let createdRecords
        try {
          const response = await apiRequest(
            `/api/memories/${memoryId}/media`,
            { method: 'POST', body: createMediaFormData(selectedFiles) },
          )
          createdRecords = response.media
        } catch (error) {
          showToast(`Could not upload media: ${error.message}`)
          return []
        }
        const targetMemory = rawMemories.find((memory) => memory.id === memoryId)
        const firstNewImage = createdRecords.find((item) => item.type === 'image')
        setGalleryMedia((prev) => [...prev, ...createdRecords])
        setRawMemories((prev) =>
          prev.map((memory) =>
            memory.id === memoryId
              ? {
                  ...memory,
                  mediaIds: [
                    ...(memory.mediaIds || []),
                    ...createdRecords.map((item) => item.id),
                  ],
                  coverMediaId:
                    memory.coverMediaId || firstNewImage?.id || createdRecords[0]?.id || null,
                  savedToGallery: true,
                }
              : memory,
          ),
        )
        showToast(
          targetMemory?.title
            ? `Added ${createdRecords.length} ${createdRecords.length === 1 ? 'item' : 'items'} to "${targetMemory.title}"`
            : `Added ${createdRecords.length} ${createdRecords.length === 1 ? 'item' : 'items'}`,
        )
        return createdRecords
      }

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
    [isRemote, rawMemories, storeOriginalFiles, showToast],
  )

  const getBookForMemory = useCallback(
    (memoryId) => memoryBooks.find((book) => book.memoryId === memoryId) || null,
    [memoryBooks],
  )

  const createBookForMemory = useCallback(
    async (memoryId, openAfter = true) => {
      const existing = memoryBooks.find((book) => book.memoryId === memoryId)
      if (existing) {
        if (openAfter) {
          setActiveBookDraft(null)
          setActiveBookId(existing.id)
          setActiveBookEditMode(false)
        }
        return existing
      }

      const memory = memories.find((m) => m.id === memoryId)
      if (!memory) return null

      const newBook = generateMemoryBook(memory, memory.media || [])
      if (isRemote) {
        let memoryBook
        try {
          const response = await apiRequest('/api/memory-books', {
            method: 'POST',
            body: JSON.stringify({
              memoryId: newBook.memoryId,
              title: newBook.title,
              description: newBook.subtitle || '',
              theme: newBook.theme || 'warm-paper',
              status: newBook.status || 'Draft',
              coverImage: newBook.coverImage || null,
              coverMediaId: newBook.coverMediaId || null,
              pages: (newBook.pages || []).map((page, index) => {
                const { id: _id, layout, mediaIds = [], ...content } = page
                return {
                  pageNumber: index + 1,
                  layout: layout || 'text',
                  content,
                  mediaIds,
                }
              }),
            }),
          })
          memoryBook = response.memoryBook
        } catch (error) {
          showToast(`Could not create Memory Book: ${error.message}`)
          return null
        }
        setMemoryBooks((prev) => [memoryBook, ...prev])
        setRemoteStats((prev) => ({ ...prev, memoryBooks: prev.memoryBooks + 1 }))
        showToast(`Created Memory Book "${memoryBook.title}"`)

        if (openAfter) {
          setActiveBookDraft(null)
          setActiveBookId(memoryBook.id)
          setActiveBookEditMode(false)
        }
        return memoryBook
      }

      setMemoryBooks((prev) => [newBook, ...prev])
      showToast(`Created Memory Book "${newBook.title}"`)

      if (openAfter) {
        setActiveBookDraft(null)
        setActiveBookId(newBook.id)
        setActiveBookEditMode(false)
      }

      return newBook
    },
    [isRemote, memoryBooks, memories, showToast],
  )

  const saveMemoryBook = useCallback(
    async (updatedBook) => {
      const stamped = {
        ...updatedBook,
        updatedAt: new Date().toISOString(),
      }
      const isNewBook =
        Boolean(stamped.isUnsavedDraft) ||
        !memoryBooks.some((book) => book.id === stamped.id)
      if (isRemote) {
        const pages = (stamped.pages || []).map((page, index) => {
          const { id: _id, mediaIds = [], layout, ...content } = page
          return {
            pageNumber: index + 1,
            layout: layout || 'text',
            content,
            mediaIds,
          }
        })
        let memoryBook
        try {
          const response = await apiRequest(
            isNewBook ? '/api/memory-books' : `/api/memory-books/${stamped.id}`,
            {
              method: isNewBook ? 'POST' : 'PATCH',
              body: JSON.stringify({
                memoryId: stamped.memoryId || null,
                title: stamped.title,
                description: stamped.subtitle || '',
                theme: stamped.theme || 'warm-paper',
                status: stamped.status || 'Draft',
                coverImage: stamped.coverImage || null,
                coverMediaId: stamped.coverMediaId || null,
                pages,
              }),
            },
          )
          memoryBook = response.memoryBook
        } catch (error) {
          showToast(`Could not save Memory Book: ${error.message}`)
          return null
        }
        setMemoryBooks((prev) =>
          isNewBook
            ? [memoryBook, ...prev]
            : prev.map((book) => (book.id === memoryBook.id ? memoryBook : book)),
        )
        if (isNewBook) {
          setRemoteStats((prev) => ({ ...prev, memoryBooks: prev.memoryBooks + 1 }))
          setActiveBookDraft(null)
          setActiveBookId(memoryBook.id)
        }
        showToast(`Saved "${memoryBook.title}"`)
        return memoryBook
      }

      const savedBook = { ...stamped, isUnsavedDraft: false }
      setMemoryBooks((prev) =>
        isNewBook
          ? [savedBook, ...prev]
          : prev.map((book) => (book.id === stamped.id ? savedBook : book)),
      )
      if (isNewBook) {
        setActiveBookDraft(null)
        setActiveBookId(stamped.id)
      }
      showToast(`Saved "${stamped.title}"`)
      return savedBook
    },
    [isRemote, memoryBooks, showToast],
  )

  const deleteMemoryBook = useCallback(
    async (bookId) => {
      if (isRemote) {
        try {
          await apiRequest(`/api/memory-books/${bookId}`, { method: 'DELETE' })
        } catch (error) {
          showToast(`Could not delete Memory Book: ${error.message}`)
          return false
        }
      }
      // Only removes the book layout; original media in My Gallery stays untouched!
      setMemoryBooks((prev) => prev.filter((book) => book.id !== bookId))
      if (isRemote) {
        setRemoteStats((prev) => ({
          ...prev,
          memoryBooks: Math.max(0, prev.memoryBooks - 1),
        }))
      }
      if (activeBookId === bookId) {
        setActiveBookDraft(null)
        setActiveBookId(null)
        setActiveBookEditMode(false)
      }
      showToast('Memory Book removed (original photos preserved in My Gallery)')
    },
    [activeBookId, isRemote, showToast],
  )

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])

  const updateUser = useCallback(
    async (updates) => {
      if (isRemote) {
        const profileName =
          updates.fullName && updates.fullName !== user.fullName
            ? updates.fullName
            : updates.name || updates.fullName
        try {
          const result = await authClient.updateUser({
            name: profileName,
            image: updates.avatar,
          })
          if (result.error) {
            showToast(result.error.message || 'Could not update your profile')
            return false
          }
        } catch (error) {
          showToast(error.message || 'Could not update your profile')
          return false
        }
      }
      setUser((prev) => ({ ...prev, ...updates }))
      showToast('Profile preferences updated')
      return true
    },
    [isRemote, showToast, user.fullName],
  )

  const stats = useMemo(() => {
    if (isRemote) return remoteStats
    return {
      totalMemories: rawMemories.length,
      adventures: rawMemories.filter(
        (memory) => memory.category === 'Trip' || memory.collectionId === 'adventures',
      ).length,
      memoryBooks: memoryBooks.length,
    }
  }, [isRemote, memoryBooks.length, rawMemories, remoteStats])

  const getCollectionCount = useCallback(
    (collectionId) => {
      return rawMemories.filter((memory) => memory.collectionId === collectionId).length
    },
    [rawMemories],
  )

  const value = useMemo(
    () => ({
      user,
      isRemote,
      updateUser,
      memories,
      galleryMedia,
      resolveMedia,
      collections,
      memoryBooks,
      notifications,
      stats,
      isLoading,
      dataError,
      refreshWorkspace,
      retryWorkspace,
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
      openMemoryBookDraft,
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
      isRemote,
      updateUser,
      memories,
      galleryMedia,
      resolveMedia,
      collections,
      memoryBooks,
      notifications,
      stats,
      isLoading,
      dataError,
      refreshWorkspace,
      retryWorkspace,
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
      openMemoryBookDraft,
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
