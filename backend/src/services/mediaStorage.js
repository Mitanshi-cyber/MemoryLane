import fs from 'node:fs/promises'
import path from 'node:path'
import { uploadRoot } from '../middleware/uploads.js'
import { HttpError } from '../middleware/httpError.js'

export function getStorageKey(filePath) {
  return path.relative(uploadRoot, filePath).split(path.sep).join('/')
}

export function resolveStorageKey(storageKey) {
  const resolved = path.resolve(uploadRoot, storageKey)
  if (!resolved.startsWith(`${uploadRoot}${path.sep}`)) {
    throw new HttpError(400, 'INVALID_MEDIA_PATH', 'The media file path is invalid.')
  }
  return resolved
}

export async function removeStoredFiles(storageKeys) {
  await Promise.all(
    storageKeys.map(async (storageKey) => {
      try {
        await fs.unlink(resolveStorageKey(storageKey))
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
      }
    }),
  )
}
