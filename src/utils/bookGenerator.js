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
  return {
    id,
    layout,
    heading: '',
    subtitle: '',
    body: '',
    mediaIds: [],
    captions: {},
    dateStamp: memory?.date || '',
    locationStamp: memory?.location || '',
  }
}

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

  pages.push({
    id: `page-cover-${Date.now()}`,
    layout: 'cover',
    heading: memory.title,
    subtitle: memory.location || '',
    body: visualMedia.length === 0 ? memory.description || '' : '',
    mediaIds: coverMediaId ? [coverMediaId] : [],
    captions: {},
    dateStamp: memory.date || '',
    locationStamp: memory.location || '',
  })

  const pageSizes = visualMedia.length === 1 ? [1] : []
  if (visualMedia.length > 1) {
    let remaining = visualMedia.length
    while (remaining > 0) {
      const count = remaining >= 3 ? 3 : remaining
      pageSizes.push(count)
      remaining -= count
    }
  }

  let cursor = 0
  for (const [index, count] of pageSizes.entries()) {
    const chunk = visualMedia.slice(cursor, cursor + count)
    const layout =
      count === 1 ? 'hero-story' : count === 2 ? 'polaroid-duo' : 'collage-trio'
    pages.push({
      id: `page-story-${Date.now()}-${index + 1}`,
      layout,
      heading: '',
      body: index === 0 ? memory.description || '' : '',
      mediaIds: chunk.map((item) => item.id),
      captions: {},
      dateStamp: memory.date || '',
      locationStamp: memory.location || '',
    })
    cursor += count
  }

  return {
    id: `book-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    memoryId: memory.id,
    title: memory.title,
    subtitle: memory.location || '',
    theme,
    coverMediaId,
    status: 'Draft',
    pages,
    createdAt: now,
    updatedAt: now,
  }
}
