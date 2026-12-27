import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import multer from 'multer'
import { config } from '../config/env.js'
import { HttpError } from './httpError.js'

const mediaTypes = new Map([
  ['image/jpeg', { type: 'IMAGE', extension: '.jpg' }],
  ['image/png', { type: 'IMAGE', extension: '.png' }],
  ['image/webp', { type: 'IMAGE', extension: '.webp' }],
  ['image/gif', { type: 'IMAGE', extension: '.gif' }],
  ['image/avif', { type: 'IMAGE', extension: '.avif' }],
  ['video/mp4', { type: 'VIDEO', extension: '.mp4' }],
  ['video/webm', { type: 'VIDEO', extension: '.webm' }],
  ['video/quicktime', { type: 'VIDEO', extension: '.mov' }],
])

export const uploadRoot = path.resolve(config.UPLOAD_DIR)

function getUserUploadDirectory(userId) {
  const ownerDirectory = crypto.createHash('sha256').update(userId).digest('hex')
  const directory = path.join(uploadRoot, ownerDirectory)
  fs.mkdirSync(directory, { recursive: true })
  return directory
}

export const uploadMemoryMedia = multer({
  storage: multer.diskStorage({
    destination(req, file, callback) {
      try {
        callback(null, getUserUploadDirectory(req.user.id))
      } catch (error) {
        callback(error)
      }
    },
    filename(req, file, callback) {
      callback(null, `${crypto.randomUUID()}${mediaTypes.get(file.mimetype).extension}`)
    },
  }),
  limits: {
    fileSize: 25 * 1024 * 1024,
    files: 20,
  },
  fileFilter(req, file, callback) {
    if (!mediaTypes.has(file.mimetype)) {
      callback(
        new HttpError(
          415,
          'UNSUPPORTED_MEDIA_TYPE',
          'Only supported image and video formats can be uploaded.',
        ),
      )
      return
    }
    callback(null, true)
  },
})

export function getMediaType(mimeType) {
  return mediaTypes.get(mimeType)?.type
}

export async function removeUploadedFiles(files = []) {
  await Promise.all(
    files.map(async (file) => {
      try {
        await fs.promises.unlink(file.path)
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
      }
    }),
  )
}
