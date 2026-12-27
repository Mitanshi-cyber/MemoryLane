import { z } from 'zod'

const dateOnly = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a YYYY-MM-DD date.')
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`)
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value
  }, 'Enter a real calendar date.')

export const memoryCreateSchema = z
  .object({
    title: z.string().trim().min(1).max(120),
    description: z.string().max(10000).default(''),
    date: dateOnly,
    location: z.string().max(300).default(''),
    category: z.string().trim().min(1).max(60).default('Everyday'),
    collectionId: z.string().min(1).nullable().optional(),
    tags: z.array(z.string().trim().min(1).max(40)).max(10).default([]),
  })
  .strict()

export const memoryUpdateSchema = memoryCreateSchema.partial()

const bookPageSchema = z
  .object({
    pageNumber: z.number().int().positive(),
    layout: z.string().trim().min(1).max(80),
    content: z.record(z.string(), z.unknown()).default({}),
    mediaIds: z.array(z.string().min(1)).max(40).default([]),
  })
  .strict()

export const memoryBookSchema = z
  .object({
    memoryId: z.string().min(1).nullable().optional(),
    title: z.string().trim().min(1).max(160),
    description: z.string().max(10000).default(''),
    coverImage: z.string().url().nullable().optional(),
    coverMediaId: z.string().min(1).nullable().optional(),
    theme: z.string().trim().min(1).max(80).default('warm-paper'),
    status: z.enum(['Draft', 'Published']).default('Draft'),
    pages: z.array(bookPageSchema).min(1).max(100),
  })
  .strict()

export const collectionCreateSchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    description: z.string().max(1000).default(''),
    icon: z.string().trim().min(1).max(40).default('folder'),
    coverImage: z.string().url().nullable().optional(),
  })
  .strict()

export const collectionUpdateSchema = collectionCreateSchema.partial()
