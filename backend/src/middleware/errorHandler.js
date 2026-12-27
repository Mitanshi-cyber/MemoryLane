import multer from 'multer'
import { Prisma } from '@prisma/client'
import { ZodError } from 'zod'
import { HttpError } from './httpError.js'

export function notFoundHandler(req, res, next) {
  next(new HttpError(404, 'NOT_FOUND', 'The requested resource was not found.'))
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    next(error)
    return
  }

  if (error instanceof HttpError) {
    res.status(error.status).json({
      error: { code: error.code, message: error.message },
    })
    return
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Check the submitted fields and try again.',
        details: error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      },
    })
    return
  }

  if (error instanceof multer.MulterError) {
    const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400
    res.status(status).json({
      error: {
        code: error.code,
        message:
          error.code === 'LIMIT_FILE_SIZE'
            ? 'A file is larger than the 25 MB upload limit.'
            : 'The uploaded files could not be accepted.',
      },
    })
    return
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    const status = error.code === 'P2002' ? 409 : error.code === 'P2025' ? 404 : 400
    const message =
      error.code === 'P2002'
        ? 'A record with those details already exists.'
        : error.code === 'P2025'
          ? 'The requested record was not found.'
          : 'The requested database operation could not be completed.'
    res.status(status).json({
      error: { code: error.code, message },
    })
    return
  }

  console.error('Unhandled API error', {
    method: req.method,
    path: req.path,
    message: error?.message,
  })
  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Something went wrong while processing the request.',
    },
  })
}
