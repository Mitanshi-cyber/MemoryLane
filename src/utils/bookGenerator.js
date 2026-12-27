export const BOOK_THEMES = [
  {
    id: 'warm-paper',
    name: 'Warm Paper',
    pageBg: '#FFFBF4',
    accentBg: '#F6ECDA',
    accentBorder: '#E5D3B4',
    accentText: '#7C5725',
    badgeBg: '#FAEAC1',
    tapeColor: 'rgba(237, 214, 159, 0.85)',
    dot: '#E6B95E',
  },
  {
    id: 'lavender-dusk',
    name: 'Lavender Dusk',
    pageBg: '#FBF9FF',
    accentBg: '#EFE8FC',
    accentBorder: '#D9C9F7',
    accentText: '#5B31B8',
    badgeBg: '#E7DCFB',
    tapeColor: 'rgba(205, 185, 246, 0.82)',
    dot: '#8D67E3',
  },
  {
    id: 'sage-journal',
    name: 'Sage Journal',
    pageBg: '#F9FCF9',
    accentBg: '#E4F2E6',
    accentBorder: '#C7E2CB',
    accentText: '#2D6B44',
    badgeBg: '#D8EDD9',
    tapeColor: 'rgba(176, 217, 184, 0.85)',
    dot: '#519B6B',
  },
  {
    id: 'golden-hour',
    name: 'Golden Hour',
    pageBg: '#FFF9F5',
    accentBg: '#FBE8DF',
    accentBorder: '#F2CFC0',
    accentText: '#A84E32',
    badgeBg: '#F9DFD2',
    tapeColor: 'rgba(244, 198, 174, 0.85)',
    dot: '#DE7B57',
  },
]

export const PAGE_LAYOUTS = [
  { id: 'cover', label: 'Cover Page', maxPhotos: 1, description: 'Title cover with framed hero photo' },
  { id: 'hero-story', label: 'Featured Story', maxPhotos: 1, description: 'Large framed photo with caption & prose' },
  { id: 'polaroid-duo', label: 'Polaroid Duo', maxPhotos: 2, description: 'Two tilted taped polaroids side by side' },
  { id: 'collage-trio', label: 'Editorial Collage', maxPhotos: 3, description: 'Asymmetric 3-photo magazine spread' },
  { id: 'split-journal', label: 'Photo & Journal', maxPhotos: 1, description: 'Side-by-side photo and lined story page' },
  { id: 'notes', label: 'Personal Notes', maxPhotos: 0, description: 'Stationery reflection & journaling page' },
  { id: 'closing', label: 'Closing Keepsake', maxPhotos: 1, description: 'Ending reflection with date & place stamp' },
]

export function getBookTheme(themeId) {
  return BOOK_THEMES.find((t) => t.id === themeId) || BOOK_THEMES[0]
}

export function createBlankPage(layout = 'hero-story', memory = null) {
  const id = `page-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  const defaults = {
    cover: {
      heading: memory?.title || 'Untitled Chapter',
      body: memory?.description || '',
      subtitle: memory?.location ? `${memory.location} · Keepsake Edition` : 'A personal memory book',
    },
    'hero-story': {
      heading: 'A moment worth keeping',
      body: 'Write the story behind this photograph — what happened just before or after the shutter clicked.',
    },
    'polaroid-duo': {
      heading: 'Side by side',
      body: 'Two snapshots from the same afternoon that belong together.',
    },
    'collage-trio': {
      heading: 'Highlights & atmosphere',
      body: 'The textures, smiles, and little details that brought this memory to life.',
    },
    'split-journal': {
      heading: 'From the journal',
      body: 'Pause here and jot down a quiet thought, a song playing nearby, or something someone said.',
    },
    notes: {
      heading: 'Personal notes & reflections',
      body: 'What do I want my future self to remember most about this day?',
    },
    closing: {
      heading: 'Until the next adventure',
      body: 'Some moments pass quickly, yet stay warm every time we turn back to these pages.',
    },
  }

  const preset = defaults[layout] || defaults['hero-story']
  return {
    id,
    layout,
    heading: preset.heading,
    subtitle: preset.subtitle || '',
    body: preset.body,
    mediaIds: [],
    captions: {},
    dateStamp: memory?.date || '',
    locationStamp: memory?.location || '',
  }
}

/**
 * Automatically turns a memory and its original gallery media into a rich,
 * multi-page visual Memory Book referencing media strictly by ID.
 */
export function generateMemoryBook(memory, mediaItems = []) {
  const now = new Date().toISOString()
  const photos = mediaItems.filter((item) => item.type === 'image')
  const visualMedia = photos.length > 0 ? photos : mediaItems
  const coverMediaId = visualMedia[0]?.id || null

  const themeByCategory = {
    Trip: 'warm-paper',
    Event: 'lavender-dusk',
    Celebration: 'golden-hour',
    Milestone: 'lavender-dusk',
    Everyday: 'sage-journal',
  }

  const theme = themeByCategory[memory.category] || 'warm-paper'
  const pages = []

  // 1. Attractive Cover Page
  pages.push({
    id: `page-cover-${Date.now()}`,
    layout: 'cover',
    heading: memory.title,
    subtitle: memory.location
      ? `${memory.location} · ${memory.category || 'Memory'} Edition`
      : `${memory.category || 'Personal'} Keepsake`,
    body: memory.description
      ? memory.description.split(/[.!?]/)[0].trim() + '.'
      : 'A curated story from our favorite moments.',
    mediaIds: coverMediaId ? [coverMediaId] : [],
    captions: {},
    dateStamp: memory.date || '',
    locationStamp: memory.location || '',
  })

  // 2. Varied visual storytelling pages based on photo count (never repetitive carousel)
  if (visualMedia.length === 0) {
    pages.push({
      id: `page-story-${Date.now()}-1`,
      layout: 'split-journal',
      heading: 'The story begins',
      body: memory.description || 'Write the story of this moment here.',
      mediaIds: [],
      captions: {},
      dateStamp: memory.date || '',
      locationStamp: memory.location || '',
    })
  } else if (visualMedia.length === 1) {
    pages.push({
      id: `page-story-${Date.now()}-1`,
      layout: 'hero-story',
      heading: 'The centerpiece moment',
      body: memory.description || 'Capture what made this moment feel so special.',
      mediaIds: [visualMedia[0].id],
      captions: {
        [visualMedia[0].id]: visualMedia[0].name || memory.title,
      },
      dateStamp: memory.date || '',
      locationStamp: memory.location || '',
    })
  } else if (visualMedia.length === 2) {
    pages.push({
      id: `page-story-${Date.now()}-1`,
      layout: 'polaroid-duo',
      heading: 'Two snapshots of the day',
      body: memory.description || 'Every frame holds its own quiet piece of the story.',
      mediaIds: [visualMedia[0].id, visualMedia[1].id],
      captions: {
        [visualMedia[0].id]: visualMedia[0].name || 'First stop',
        [visualMedia[1].id]: visualMedia[1].name || 'A favorite view',
      },
      dateStamp: memory.date || '',
      locationStamp: memory.location || '',
    })
  } else if (visualMedia.length === 3) {
    pages.push({
      id: `page-story-${Date.now()}-1`,
      layout: 'hero-story',
      heading: 'Opening the chapter',
      body: memory.description || 'Where the memory truly unfolded.',
      mediaIds: [visualMedia[0].id],
      captions: {
        [visualMedia[0].id]: visualMedia[0].name || 'Setting the scene',
      },
      dateStamp: memory.date || '',
      locationStamp: memory.location || '',
    })
    pages.push({
      id: `page-story-${Date.now()}-2`,
      layout: 'polaroid-duo',
      heading: 'Saved in polaroids',
      body: 'The laughter, scenery, and small details captured right after.',
      mediaIds: [visualMedia[1].id, visualMedia[2].id],
      captions: {
        [visualMedia[1].id]: visualMedia[1].name || 'Favorite frame',
        [visualMedia[2].id]: visualMedia[2].name || 'Golden light',
      },
      dateStamp: memory.date || '',
      locationStamp: memory.location || '',
    })
  } else {
    // 4+ photos: alternate Collage Trio, Polaroid Duo, and Split Journal for magazine variety
    let cursor = 0
    let pageNum = 1
    while (cursor < visualMedia.length) {
      const remaining = visualMedia.length - cursor
      if (remaining >= 3 && pageNum % 2 === 1) {
        const chunk = visualMedia.slice(cursor, cursor + 3)
        pages.push({
          id: `page-story-${Date.now()}-${pageNum}`,
          layout: 'collage-trio',
          heading: pageNum === 1 ? 'Moments in collage' : 'More scenes from the day',
          body:
            pageNum === 1
              ? memory.description || 'Highlights woven together on a single spread.'
              : 'Snapshots worth lingering over.',
          mediaIds: chunk.map((m) => m.id),
          captions: Object.fromEntries(
            chunk.map((m, idx) => [m.id, m.name || `Snapshot ${cursor + idx + 1}`]),
          ),
          dateStamp: memory.date || '',
          locationStamp: memory.location || '',
        })
        cursor += 3
      } else if (remaining >= 2) {
        const chunk = visualMedia.slice(cursor, cursor + 2)
        pages.push({
          id: `page-story-${Date.now()}-${pageNum}`,
          layout: 'polaroid-duo',
          heading: pageNum === 1 ? 'Snapshots together' : 'Paired keepsakes',
          body:
            pageNum === 1
              ? memory.description || 'Two frames side by side from the memory.'
              : 'Little highlights that complement each other.',
          mediaIds: chunk.map((m) => m.id),
          captions: Object.fromEntries(
            chunk.map((m, idx) => [m.id, m.name || `Moment ${cursor + idx + 1}`]),
          ),
          dateStamp: memory.date || '',
          locationStamp: memory.location || '',
        })
        cursor += 2
      } else {
        const single = visualMedia[cursor]
        pages.push({
          id: `page-story-${Date.now()}-${pageNum}`,
          layout: 'split-journal',
          heading: 'One last frame',
          body: 'A closing photograph paired with room for your favorite takeaway.',
          mediaIds: [single.id],
          captions: { [single.id]: single.name || 'Final snapshot' },
          dateStamp: memory.date || '',
          locationStamp: memory.location || '',
        })
        cursor += 1
      }
      pageNum += 1
    }
  }

  // 3. Dedicated Personal Notes Page
  pages.push({
    id: `page-notes-${Date.now()}`,
    layout: 'notes',
    heading: 'Personal notes & reflections',
    body:
      memory.tags?.length > 0
        ? `Little reminders from this day (${memory.tags.map((t) => `#${t}`).join(' ')}):\n\nWhat made me smile the most? Write a note to your future self...`
        : 'What made me smile the most? Write a note, inside joke, or small detail to revisit years from now...',
    mediaIds: [],
    captions: {},
    dateStamp: memory.date || '',
    locationStamp: memory.location || '',
  })

  // 4. Closing Keepsake Page
  pages.push({
    id: `page-closing-${Date.now()}`,
    layout: 'closing',
    heading: 'Kept for always',
    subtitle: memory.title,
    body: 'This memory book references your original media in My Gallery — you can rearrange, rewrite, or add pages anytime without altering the originals.',
    mediaIds: visualMedia.length > 1 ? [visualMedia[visualMedia.length - 1].id] : [],
    captions: {},
    dateStamp: memory.date || '',
    locationStamp: memory.location || '',
  })

  return {
    id: `book-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    memoryId: memory.id,
    title: memory.title,
    subtitle: memory.location
      ? `${memory.location} · Personal Keepsake`
      : 'A crafted MemoryLane story',
    theme,
    coverMediaId,
    status: 'Draft',
    pages,
    createdAt: now,
    updatedAt: now,
  }
}
