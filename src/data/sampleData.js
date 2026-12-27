import colAdventures from '../assets/col-adventures.jpg'
import colCollege from '../assets/col-college.jpg'
import collegeFest from '../assets/college-fest.jpg'
import rishikeshTrip from '../assets/rishikesh-trip.svg'
import birthdayCake from '../assets/birthday-cake.svg'
import onThisDaySunset from '../assets/on-this-day.svg'
import colPeople from '../assets/col-people.svg'
import colLittleMoments from '../assets/col-little-moments.svg'

export const INITIAL_USER = {
  name: 'Alex',
  fullName: 'Alex Rivera',
  email: 'alex@memorylane.app',
  initials: 'AR',
  avatar: null,
}

export const INITIAL_COLLECTIONS = [
  {
    id: 'my-people',
    name: 'My People',
    icon: 'users',
    dotColor: '#E57A8D',
    tintBg: '#FCE8EC',
    coverImage: colPeople,
    baseCount: 24,
  },
  {
    id: 'adventures',
    name: 'Adventures',
    icon: 'mountain',
    dotColor: '#4BA87A',
    tintBg: '#E3F3EA',
    coverImage: colAdventures,
    baseCount: 32,
  },
  {
    id: 'college-life',
    name: 'College Life',
    icon: 'graduation',
    dotColor: '#E8A845',
    tintBg: '#FBF0D9',
    coverImage: colCollege,
    baseCount: 28,
  },
  {
    id: 'little-moments',
    name: 'Little Moments',
    icon: 'heart',
    dotColor: '#8A63D9',
    tintBg: '#EFE8FC',
    coverImage: colLittleMoments,
    baseCount: 44,
  },
]

/**
 * Separate immutable original media records (mirrors future `gallery_media` table
 * backed by Cloudinary + Neon PostgreSQL).
 */
export const INITIAL_GALLERY_MEDIA = [
  {
    id: 'med-r1',
    memoryId: 'mem-rishikesh',
    type: 'image',
    url: rishikeshTrip,
    name: 'Suspension bridge morning',
    isBundled: true,
    createdAt: '2025-12-18T06:45:00.000Z',
  },
  {
    id: 'med-r2',
    memoryId: 'mem-rishikesh',
    type: 'image',
    url: colAdventures,
    name: 'Mountain valley lake',
    isBundled: true,
    createdAt: '2025-12-18T11:20:00.000Z',
  },
  {
    id: 'med-r3',
    memoryId: 'mem-rishikesh',
    type: 'image',
    url: onThisDaySunset,
    name: 'Riverbank sunset glow',
    isBundled: true,
    createdAt: '2025-12-18T17:35:00.000Z',
  },
  {
    id: 'med-c1',
    memoryId: 'mem-college-fest',
    type: 'image',
    url: collegeFest,
    name: 'Main stage evening',
    isBundled: true,
    createdAt: '2026-03-14T20:15:00.000Z',
  },
  {
    id: 'med-c2',
    memoryId: 'mem-college-fest',
    type: 'image',
    url: colCollege,
    name: 'Campus courtyard morning',
    isBundled: true,
    createdAt: '2026-03-14T09:10:00.000Z',
  },
  {
    id: 'med-b1',
    memoryId: 'mem-birthday',
    type: 'image',
    url: birthdayCake,
    name: 'Birthday cake candles',
    isBundled: true,
    createdAt: '2025-07-22T21:00:00.000Z',
  },
  {
    id: 'med-s1',
    memoryId: 'mem-sunset-throwback',
    type: 'image',
    url: onThisDaySunset,
    name: 'Golden hour reflection',
    isBundled: true,
    createdAt: '2025-12-27T17:15:00.000Z',
  },
]

export const BUNDLED_MEDIA_URLS = Object.fromEntries(
  INITIAL_GALLERY_MEDIA.map((item) => [item.id, item.url]),
)

export const BUNDLED_COLLECTION_COVERS = Object.fromEntries(
  INITIAL_COLLECTIONS.map((col) => [col.id, col.coverImage]),
)

/**
 * Memories reference original media records strictly via `mediaIds`.
 */
export const INITIAL_MEMORIES = [
  {
    id: 'mem-rishikesh',
    title: 'A weekend in Rishikesh',
    description:
      'Early morning fog floating over the Ganges, hot ginger chai by Ram Jhula, and hours of unhurried laughter crossing the suspension bridge before the crowds arrived.',
    date: '2025-12-18',
    location: 'Rishikesh',
    category: 'Trip',
    collectionId: 'adventures',
    tags: ['travel', 'mountains', 'friends', 'weekend'],
    mediaIds: ['med-r1', 'med-r2', 'med-r3'],
    coverMediaId: 'med-r1',
    savedToGallery: true,
    isRecent: false,
  },
  {
    id: 'mem-college-fest',
    title: "College fest '26",
    description:
      'Violet lights spilling across the campus lawn, everyone singing along to the encore under string lights, and that unmistakable feeling of making a night last forever.',
    date: '2026-03-14',
    location: 'IIT Delhi',
    category: 'Event',
    collectionId: 'college-life',
    tags: ['college', 'music', 'festival', 'campus'],
    mediaIds: ['med-c1', 'med-c2'],
    coverMediaId: 'med-c1',
    savedToGallery: true,
    isRecent: false,
  },
  {
    id: 'mem-birthday',
    title: 'Birthday little moments',
    description:
      'Homemade berry cream cake, candles glowing in the warm living room, and the people who know how to make an ordinary evening feel truly unforgettable.',
    date: '2025-07-22',
    location: 'Home',
    category: 'Celebration',
    collectionId: 'my-people',
    tags: ['birthday', 'family', 'celebration', 'gratitude'],
    mediaIds: ['med-b1'],
    coverMediaId: 'med-b1',
    savedToGallery: true,
    isRecent: false,
  },
  {
    id: 'mem-sunset-throwback',
    title: 'Golden hour by the river',
    description:
      'We sat along the quiet riverbank watching amber light dissolve into lavender ripples. No music, no hurry — just taking in the stillness after a long hike.',
    date: '2025-12-27',
    location: 'Rishikesh',
    category: 'Everyday',
    collectionId: 'little-moments',
    tags: ['sunset', 'peaceful', 'river', 'nature'],
    mediaIds: ['med-s1'],
    coverMediaId: 'med-s1',
    savedToGallery: true,
    isOnThisDay: true,
    isRecent: false,
  },
]

/**
 * Editable Memory Books stored separately from original gallery media.
 * Each page references original photos by `mediaId` — never duplicating files.
 */
export const INITIAL_MEMORY_BOOKS = [
  {
    id: 'book-rishikesh',
    memoryId: 'mem-rishikesh',
    title: 'A Weekend in Rishikesh',
    subtitle: 'Rishikesh · Winter Foothills Edition',
    theme: 'warm-paper',
    coverMediaId: 'med-r1',
    status: 'Published',
    createdAt: '2025-12-19T10:00:00.000Z',
    updatedAt: '2025-12-20T09:15:00.000Z',
    pages: [
      {
        id: 'pg-rk-cover',
        layout: 'cover',
        heading: 'A Weekend in Rishikesh',
        subtitle: 'Rishikesh · Winter Foothills Edition',
        body: 'Ginger chai, suspension bridges, and slow mountain mornings.',
        mediaIds: ['med-r1'],
        captions: { 'med-r1': 'Crossing the bridge at sunrise' },
        dateStamp: '2025-12-18',
        locationStamp: 'Rishikesh',
      },
      {
        id: 'pg-rk-story',
        layout: 'hero-story',
        heading: 'Morning fog over the emerald river',
        subtitle: '',
        body: 'Early morning fog floated over the Ganges while the hills slowly turned gold. We walked across the bridge before the crowds woke up and grabbed hot ginger chai from a corner stall.',
        mediaIds: ['med-r1'],
        captions: { 'med-r1': 'First light over Ram Jhula' },
        dateStamp: '2025-12-18',
        locationStamp: 'Rishikesh',
      },
      {
        id: 'pg-rk-duo',
        layout: 'polaroid-duo',
        heading: 'From turquoise peaks to amber dusk',
        subtitle: '',
        body: 'Two quiet chapters of the same day — crisp alpine air in the afternoon and lavender reflections settling over the water at sundown.',
        mediaIds: ['med-r2', 'med-r3'],
        captions: {
          'med-r2': 'Still alpine water',
          'med-r3': 'Sunset along the ghat',
        },
        dateStamp: '2025-12-18',
        locationStamp: 'Rishikesh',
      },
      {
        id: 'pg-rk-notes',
        layout: 'notes',
        heading: 'Personal notes & reflections',
        subtitle: '',
        body: 'Note to future self:\n\nNever rush past the early mornings. Sitting on the steps with warm cups in our hands, laughing over bad navigation, ended up being the best part of the whole trip.',
        mediaIds: [],
        captions: {},
        dateStamp: '2025-12-18',
        locationStamp: 'Rishikesh',
      },
      {
        id: 'pg-rk-close',
        layout: 'closing',
        heading: 'Until the hills call again',
        subtitle: 'A Weekend in Rishikesh',
        body: 'Original photographs remain untouched in My Gallery. Come back anytime to add a new page or memory note.',
        mediaIds: ['med-r3'],
        captions: {},
        dateStamp: '2025-12-18',
        locationStamp: 'Rishikesh',
      },
    ],
  },
]

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'On this day · 1 year ago',
    description: 'You saved "Golden hour by the river" from your Rishikesh trip.',
    time: 'Today',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'Memory Book ready',
    description: 'Open "A Weekend in Rishikesh" or create a new book from any memory.',
    time: 'Just now',
    read: true,
  },
]
