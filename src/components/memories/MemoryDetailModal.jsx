import { useState, useRef } from 'react'
import {
  Calendar,
  MapPin,
  Tag,
  ChevronLeft,
  ChevronRight,
  FolderHeart,
  Images,
  Plus,
  Film,
  BookOpen,
  Sparkles,
  PenLine,
  ShieldCheck,
  FileText,
} from 'lucide-react'
import Modal from '../ui/Modal'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { useMemories } from '../../hooks/useMemories'
import { formatFullDate } from '../../utils/formatDate'
import { getBookTheme } from '../../utils/bookGenerator'
import { getMediaCrossOrigin } from '../../services/api'

export default function MemoryDetailModal() {
  const {
    activeMemory,
    activeMemoryTab,
    setActiveMemoryTab,
    closeMemoryDetail,
    collections,
    addMediaToMemory,
    getBookForMemory,
    createBookForMemory,
    openMemoryBook,
    resolveMedia,
  } = useMemories()
  const [slideIndex, setSlideIndex] = useState(0)
  const fileInputRef = useRef(null)

  if (!activeMemory) return null

  const mediaList = activeMemory.media || []
  const safeIndex = mediaList.length > 0 && slideIndex < mediaList.length ? slideIndex : 0
  const currentMedia = mediaList[safeIndex] || null
  const collection = collections.find((c) => c.id === activeMemory.collectionId)
  const linkedBook = getBookForMemory(activeMemory.id)
  const hasEnoughContent = mediaList.length >= 1 || Boolean(activeMemory.description?.trim())

  const handleClose = () => {
    setSlideIndex(0)
    closeMemoryDetail()
  }

  const handleAddFiles = async (event) => {
    const prevLength = mediaList.length
    const added = await addMediaToMemory(activeMemory.id, event.target.files)
    event.target.value = ''
    if (added.length > 0) {
      setSlideIndex(prevLength)
    }
  }

  const handleCreateBook = () => {
    createBookForMemory(activeMemory.id, true)
  }

  const handleOpenBook = (editMode = false) => {
    if (!linkedBook) return
    openMemoryBook(linkedBook.id, editMode)
  }

  const bookTheme = linkedBook ? getBookTheme(linkedBook.theme) : null
  const bookCoverMedia = linkedBook
    ? resolveMedia(linkedBook.coverMediaId) || mediaList[0] || null
    : null

  return (
    <Modal
      isOpen={Boolean(activeMemory)}
      onClose={handleClose}
      maxWidth="max-w-2xl"
      title={activeMemory.title}
      headerSlot={
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <Badge category={activeMemory.category} />
          {activeMemory.savedToGallery !== false && (
            <span className="inline-flex items-center gap-1 rounded-full bg-cream-deep/80 px-2.5 py-1 text-[11px] font-semibold text-ink-muted">
              <Images className="h-3 w-3" />
              Preserved in My Gallery
            </span>
          )}
        </div>
      }
    >
      <div className="space-y-5">
        {/* Two clearly distinguishable experiences: Photos & Media vs Memory Book */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-sand/85 bg-white p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setActiveMemoryTab('media')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition-all ${
                activeMemoryTab === 'media'
                  ? 'bg-lavender-soft text-violet-brand'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Images className="h-4 w-4" />
              Photos &amp; Media
              <span className="ml-0.5 rounded-full bg-white/80 px-1.5 py-0.5 text-[11px] font-bold text-ink-muted">
                {mediaList.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveMemoryTab('book')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition-all ${
                activeMemoryTab === 'book'
                  ? 'bg-peach-soft text-[#b85334]'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              Memory Book
              {linkedBook && (
                <span className="ml-0.5 h-2 w-2 rounded-full bg-[#c15d3e]" aria-hidden="true" />
              )}
            </button>
          </div>

          {hasEnoughContent && (
            <button
              type="button"
              onClick={() => (linkedBook ? handleOpenBook(false) : handleCreateBook())}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                linkedBook
                  ? 'bg-peach-soft text-[#b85334] hover:bg-[#f7d8cb]'
                  : 'bg-violet-brand text-white shadow-sm hover:bg-violet-hover'
              }`}
            >
              {linkedBook ? (
                <>
                  <BookOpen className="h-3.5 w-3.5" />
                  Open Memory Book
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  Create Memory Book
                </>
              )}
            </button>
          )}
        </div>

        {/* Hidden file picker for adding more photos or videos */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          className="hidden"
          onChange={handleAddFiles}
        />

        {activeMemoryTab === 'media' ? (
          <div className="space-y-5">
            {/* Existing Photos & Media viewer */}
            {currentMedia ? (
              <div className="relative overflow-hidden rounded-3xl bg-cream-deep shadow-inner">
                {currentMedia.type === 'video' ? (
                  <video
                    src={currentMedia.url}
                    crossOrigin={getMediaCrossOrigin(currentMedia.url)}
                    controls
                    className="max-h-[380px] w-full bg-black object-contain"
                  />
                ) : (
                  <img
                    src={currentMedia.url}
                    crossOrigin={getMediaCrossOrigin(currentMedia.url)}
                    alt={currentMedia.name || activeMemory.title}
                    className="max-h-[380px] w-full object-cover"
                  />
                )}

                {mediaList.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setSlideIndex((prev) => (prev - 1 + mediaList.length) % mediaList.length)
                      }
                      aria-label="Previous media"
                      className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-md hover:bg-white"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSlideIndex((prev) => (prev + 1) % mediaList.length)}
                      aria-label="Next media"
                      className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-md hover:bg-white"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                      {safeIndex + 1} / {mediaList.length}
                    </span>
                  </>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-sand bg-white/70 py-12 text-ink-muted transition-colors hover:border-violet-brand/45 hover:bg-lavender-soft/35 hover:text-violet-brand"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lavender-soft text-violet-brand">
                  <Plus className="h-6 w-6" strokeWidth={2.3} />
                </span>
                <span className="text-sm font-semibold">Add photos or videos to this memory</span>
              </button>
            )}

            {/* Thumbnail strip with prominent '+' tile to add more photos/videos */}
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {mediaList.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`View media ${idx + 1}`}
                  className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 transition-all ${
                    idx === safeIndex
                      ? 'border-violet-brand ring-2 ring-violet-brand/20'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  {item.type === 'video' ? (
                    <>
                      <video
                        src={item.url}
                        crossOrigin={getMediaCrossOrigin(item.url)}
                        muted
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-black/25 text-white">
                        <Film className="h-4 w-4" />
                      </span>
                    </>
                  ) : (
                    <img
                      src={item.url}
                      crossOrigin={getMediaCrossOrigin(item.url)}
                      alt={item.name || `Photo ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  )}
                </button>
              ))}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Add more photos or videos"
                aria-label="Add more photos or videos to this memory"
                className="flex h-16 w-16 shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl border-2 border-dashed border-violet-brand/45 bg-lavender-soft/60 text-violet-brand transition-all hover:border-violet-brand hover:bg-lavender-soft active:scale-95"
              >
                <Plus className="h-5 w-5" strokeWidth={2.4} />
                <span className="text-[10px] font-bold leading-none">Add</span>
              </button>
            </div>

            {/* Meta pills */}
            <div className="flex flex-wrap items-center gap-2.5 text-sm text-ink-muted">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sand/70 bg-white px-3.5 py-1.5 font-medium">
                <Calendar className="h-4 w-4 text-violet-brand" />
                {formatFullDate(activeMemory.date)}
              </span>
              {activeMemory.location && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sand/70 bg-white px-3.5 py-1.5 font-medium">
                  <MapPin className="h-4 w-4 text-violet-brand" />
                  {activeMemory.location}
                </span>
              )}
              {collection && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sand/70 bg-white px-3.5 py-1.5 font-medium">
                  <FolderHeart
                    className="h-4 w-4"
                    style={{ color: collection.dotColor }}
                  />
                  {collection.name}
                </span>
              )}
            </div>

            {/* Story / description */}
            <div className="rounded-3xl border border-sand/65 bg-white p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-ink-soft">
                Memory note
              </h3>
              <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-ink">
                {activeMemory.description || 'No written note added for this moment yet.'}
              </p>
            </div>

            {/* Tags */}
            {activeMemory.tags && activeMemory.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <Tag className="h-4 w-4 text-ink-soft" />
                {activeMemory.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-lavender-soft px-3 py-1 text-xs font-semibold text-violet-brand"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        ) : linkedBook ? (
          /* Memory Book exists: show designed book cover preview + Open/Edit actions */
          <div className="space-y-4">
            <div
              className="relative flex flex-col gap-5 overflow-hidden rounded-[26px] border p-5 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:p-6"
              style={{
                backgroundColor: bookTheme.pageBg,
                borderColor: bookTheme.accentBorder,
              }}
            >
              <div className="relative mx-auto w-44 shrink-0 -rotate-2 rounded-xl bg-white p-2 pb-4 shadow-[0_14px_28px_-10px_rgba(45,30,68,0.22)] sm:mx-0">
                <span
                  className="absolute -top-2.5 left-1/2 h-3.5 w-12 -translate-x-1/2 rotate-1 rounded-[2px]"
                  style={{ backgroundColor: bookTheme.tapeColor }}
                  aria-hidden="true"
                />
                {bookCoverMedia ? (
                  bookCoverMedia.type === 'video' ? (
                    <video
                      src={bookCoverMedia.url}
                      crossOrigin={getMediaCrossOrigin(bookCoverMedia.url)}
                      muted
                      className="aspect-[4/3] w-full rounded-lg object-cover bg-black"
                    />
                  ) : (
                    <img
                      src={bookCoverMedia.url}
                      crossOrigin={getMediaCrossOrigin(bookCoverMedia.url)}
                      alt={linkedBook.title}
                      className="aspect-[4/3] w-full rounded-lg object-cover bg-cream-deep"
                    />
                  )
                ) : (
                  <div className="flex aspect-[4/3] w-full items-center justify-center rounded-lg bg-cream-deep text-ink-soft">
                    <BookOpen className="h-7 w-7" />
                  </div>
                )}
                <p className="mt-2 truncate text-center font-display text-xs font-bold text-ink-muted">
                  {linkedBook.title}
                </p>
              </div>

              <div className="flex flex-1 flex-col items-center text-center sm:items-start sm:text-left">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-bold"
                  style={{
                    backgroundColor: bookTheme.badgeBg,
                    color: bookTheme.accentText,
                  }}
                >
                  {linkedBook.status} · {bookTheme.name}
                </span>
                <h3 className="mt-2 font-display text-[28px] font-bold leading-tight text-ink">
                  {linkedBook.title}
                </h3>
                <p className="mt-1 text-sm text-ink-muted">
                  {linkedBook.subtitle || 'An editable picture book referencing your original photos.'}
                </p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                  <FileText className="h-3.5 w-3.5" />
                  {linkedBook.pages.length} designed pages
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
                  <Button size="sm" onClick={() => handleOpenBook(false)}>
                    <BookOpen className="h-4 w-4" />
                    Open Memory Book
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleOpenBook(true)}
                  >
                    <PenLine className="h-4 w-4" />
                    Edit Book
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-2xl bg-mint-soft/75 px-4 py-3 text-xs leading-relaxed text-[#2d5a38]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#3c834d]" />
              <p>
                This book is stored separately from your original uploads. Editing
                captions, rearranging pages, or removing photos from the book never
                modifies <strong>My Gallery</strong>.
              </p>
            </div>
          </div>
        ) : (
          /* No book yet: clear Create Memory Book invitation */
          <div className="space-y-4">
            <div className="rounded-[26px] border border-dashed border-[#eabfb0] bg-[#fff8f3] p-6 text-center sm:p-8">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-peach-soft text-[#c15d3e]">
                <BookOpen className="h-7 w-7" strokeWidth={1.9} />
              </div>
              <h3 className="font-display text-[28px] font-bold leading-snug text-ink">
                Turn this memory into a picture book
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-ink-muted">
                We&apos;ll arrange your {mediaList.length}{' '}
                {mediaList.length === 1 ? 'photo' : 'photos'} into a designed
                multi-page scrapbook with a cover page, varied layouts, personal
                notes, and a keepsake closing page.
              </p>

              <div className="mx-auto mt-5 flex max-w-md flex-wrap justify-center gap-2 text-[11.5px] font-semibold text-ink-muted">
                <span className="rounded-full bg-white px-3 py-1 border border-sand/70">Cover page</span>
                <span className="rounded-full bg-white px-3 py-1 border border-sand/70">
                  {mediaList.length >= 3
                    ? 'Story + Polaroid duo'
                    : mediaList.length === 2
                      ? 'Polaroid duo spread'
                      : 'Featured story page'}
                </span>
                <span className="rounded-full bg-white px-3 py-1 border border-sand/70">Personal notes</span>
                <span className="rounded-full bg-white px-3 py-1 border border-sand/70">Closing keepsake</span>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                <Button onClick={handleCreateBook} disabled={!hasEnoughContent}>
                  <Sparkles className="h-4 w-4" />
                  Create Memory Book
                </Button>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-2xl bg-lavender-soft/65 px-4 py-3 text-xs leading-relaxed text-ink-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-violet-brand" />
              <p>
                Your Memory Book references the original files in{' '}
                <strong className="text-ink">My Gallery</strong> without duplicating or
                overwriting them.
              </p>
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}
