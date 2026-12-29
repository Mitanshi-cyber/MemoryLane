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

export const aiBookDraftRequestSchema = z
  .object({
    memoryId: z.string().trim().min(1).max(191),
    mediaIds: z
      .array(z.string().trim().min(1).max(191))
      .min(1)
      .max(8)
      .refine((mediaIds) => new Set(mediaIds).size === mediaIds.length, {
        message: 'Select each photo only once.',
      }),
    title: z.string().trim().max(160).optional(),
    date: dateOnly.optional(),
    location: z.string().trim().max(300).optional(),
    notes: z.string().max(3000).optional(),
    syntheticDemoConfirmed: z.literal(true),
  })
  .strict()

const generatedPageSchema = z
  .object({
    layout: z.enum([
      'cover',
      'hero-story',
      'polaroid-duo',
      'collage-trio',
      'split-journal',
      'notes',
      'closing',
    ]),
    subtitle: z.string().max(180).default(''),
    heading: z.string().max(100),
    body: z.string().max(1200),
    mediaIds: z.array(z.string().min(1).max(191)).max(3),
    captions: z
      .array(
        z
          .object({
            mediaId: z.string().min(1).max(191),
            text: z.string().max(180),
          })
          .strict(),
      )
      .max(3),
  })
  .strict()

export const aiBookGeneratedContentSchema = z
  .object({
    title: z.string().trim().min(1).max(160),
    subtitle: z.string().max(180).default(''),
    theme: z.enum(['warm-paper', 'lavender-dusk', 'sage-journal', 'golden-hour']),
    pages: z.array(generatedPageSchema).min(1).max(12),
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
