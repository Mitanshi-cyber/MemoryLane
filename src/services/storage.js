/**
 * Persistence adapter for MemoryLane (frontend-only milestone).
 * Structured with separate stores matching future Neon PostgreSQL tables
 * and Cloudinary media references:
 *   - memories      -> memories metadata table (references mediaIds)
 *   - galleryMedia  -> immutable original media table (Blobs stored in IndexedDB)
 *   - memoryBooks   -> editable multi-page Memory Books table (references mediaIds)
 */

const KEYS = {
  memories: 'memorylane_memories_v2',
  galleryMedia: 'memorylane_gallery_media_v2',
  memoryBooks: 'memorylane_books_v2',
}

const IDB_NAME = 'memorylane-media-db'
const IDB_STORE = 'original-media-blobs'
const IDB_VERSION = 1

let dbPromise = null

function openMediaDB() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null)
  if (dbPromise) return dbPromise

  dbPromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(IDB_NAME, IDB_VERSION)
      request.onupgradeneeded = () => {
        const db = request.result
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE)
        }
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })

  return dbPromise
}

export async function saveMediaBlob(blobKey, fileOrBlob) {
  const db = await openMediaDB()
  if (!db || !blobKey || !fileOrBlob) return false

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite')
      tx.objectStore(IDB_STORE).put(fileOrBlob, blobKey)
      tx.oncomplete = () => resolve(true)
      tx.onerror = () => resolve(false)
    } catch {
      resolve(false)
    }
  })
}

export async function getMediaBlob(blobKey) {
  const db = await openMediaDB()
  if (!db || !blobKey) return null

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly')
      const request = tx.objectStore(IDB_STORE).get(blobKey)
      request.onsuccess = () => resolve(request.result || null)
      request.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

export async function getAllMediaBlobs(blobKeys) {
  const entries = await Promise.all(
    blobKeys.map(async (key) => [key, await getMediaBlob(key)]),
  )
  return Object.fromEntries(entries.filter(([, blob]) => Boolean(blob)))
}

export function loadJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

export function saveJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function loadPersistedState() {
  return {
    memories: loadJSON(KEYS.memories, null),
    galleryMedia: loadJSON(KEYS.galleryMedia, null),
    memoryBooks: loadJSON(KEYS.memoryBooks, null),
  }
}

export function persistMemories(memories) {
  // Store pure metadata (mediaIds), never ephemeral blob URLs
  saveJSON(KEYS.memories, memories)
}

export function persistGalleryMedia(galleryMedia) {
  // Strip ephemeral runtime object URLs before saving metadata.
  // Bundled static asset URLs are restored from initial data on hydrate.
  const serializable = galleryMedia.map((item) => ({
    id: item.id,
    memoryId: item.memoryId,
    type: item.type,
    name: item.name,
    mimeType: item.mimeType || null,
    size: item.size || null,
    blobKey: item.blobKey || null,
    isBundled: Boolean(item.isBundled),
    createdAt: item.createdAt,
  }))
  saveJSON(KEYS.galleryMedia, serializable)
}

export function persistMemoryBooks(memoryBooks) {
  saveJSON(KEYS.memoryBooks, memoryBooks)
}
