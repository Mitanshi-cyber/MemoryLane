import { useState, useEffect, useRef } from 'react'
import {
  X,
  ChevronLeft,
  ChevronRight,
  PenLine,
  BookOpen,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  ImagePlus,
  Check,
  ShieldCheck,
} from 'lucide-react'
import BookPageCanvas from './BookPageCanvas'
import Button from '../ui/Button'
import { FieldLabel, Input, Textarea, Select } from '../ui/Input'
import { useMemories } from '../../hooks/useMemories'
import {
  BOOK_THEMES,
  PAGE_LAYOUTS,
  createBlankPage,
} from '../../utils/bookGenerator'
import { getMediaCrossOrigin } from '../../services/api'

export default function MemoryBookStudio() {
  const { activeBook } = useMemories()
  if (!activeBook) return null
  return <MemoryBookStudioInner key={activeBook.id} activeBook={activeBook} />
}

function MemoryBookStudioInner({ activeBook }) {
  const {
    activeBookEditMode,
    setActiveBookEditMode,
    closeMemoryBook,
    saveMemoryBook,
    resolveMedia,
    memories,
    addMediaToMemory,
  } = useMemories()

  const [draft, setDraft] = useState(() => structuredClone(activeBook))
  const [pageIndex, setPageIndex] = useState(0)
  const [direction, setDirection] = useState('next')
  const [isDirty, setIsDirty] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [newPageLayout, setNewPageLayout] = useState('polaroid-duo')
  const uploadInputRef = useRef(null)
  const stageScrollRef = useRef(null)

  // Keyboard arrow navigation in Read mode & Esc to close
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        closeMemoryBook()
      } else if (!activeBookEditMode && e.key === 'ArrowRight') {
        setDirection('next')
        setPageIndex((prev) => Math.min(prev + 1, draft.pages.length - 1))
      } else if (!activeBookEditMode && e.key === 'ArrowLeft') {
        setDirection('prev')
        setPageIndex((prev) => Math.max(prev - 1, 0))
      }
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey, true)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKey, true)
    }
  }, [draft.pages.length, activeBookEditMode, closeMemoryBook])

  const sourceMemory = memories.find((m) => m.id === draft.memoryId) || null
  const galleryPool = sourceMemory?.media || []
  const safePageIndex = Math.min(pageIndex, draft.pages.length - 1)
  const currentPage = draft.pages[safePageIndex]

  const updateDraft = (updater) => {
    setDraft((prev) => {
      const next = updater(prev)
      return next
    })
    setIsDirty(true)
  }

  const updateCurrentPage = (updates) => {
    updateDraft((prev) => ({
      ...prev,
      pages: prev.pages.map((pg, idx) =>
        idx === safePageIndex ? { ...pg, ...updates } : pg,
      ),
    }))
  }

  const handleGoToPage = (targetIndex) => {
    if (targetIndex < 0 || targetIndex >= draft.pages.length) return
    setDirection(targetIndex >= safePageIndex ? 'next' : 'prev')
    setPageIndex(targetIndex)
    if (stageScrollRef.current) {
      stageScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleSave = async () => {
    if (isSaving) return
    setIsSaving(true)
    try {
      const saved = await saveMemoryBook(draft)
      if (saved) {
        setDraft(structuredClone(saved))
        setIsDirty(false)
      }
    } finally {
      setIsSaving(false)
    }
  }

  const handleToggleMediaOnPage = (mediaId) => {
    const exists = (currentPage.mediaIds || []).includes(mediaId)
    const nextMediaIds = exists
      ? currentPage.mediaIds.filter((id) => id !== mediaId)
      : [...(currentPage.mediaIds || []), mediaId]
    updateCurrentPage({ mediaIds: nextMediaIds })
  }

  const handleMoveMedia = (idx, delta) => {
    const list = [...(currentPage.mediaIds || [])]
    const target = idx + delta
    if (target < 0 || target >= list.length) return
    ;[list[idx], list[target]] = [list[target], list[idx]]
    updateCurrentPage({ mediaIds: list })
  }

  const handleCaptionChange = (mediaId, value) => {
    updateCurrentPage({
      captions: {
        ...(currentPage.captions || {}),
        [mediaId]: value,
      },
    })
  }

  const handleAddPage = () => {
    const newPage = createBlankPage(newPageLayout, sourceMemory)
    const insertAt = safePageIndex + 1
    updateDraft((prev) => {
      const nextPages = [...prev.pages]
      nextPages.splice(insertAt, 0, newPage)
      return { ...prev, pages: nextPages }
    })
    setDirection('next')
    setPageIndex(insertAt)
  }

  const handleDeleteCurrentPage = () => {
    if (draft.pages.length <= 1) return
    updateDraft((prev) => ({
      ...prev,
      pages: prev.pages.filter((_, idx) => idx !== safePageIndex),
    }))
    setPageIndex(Math.max(0, safePageIndex - 1))
  }

  const handleMovePageOrder = (delta) => {
    const target = safePageIndex + delta
    if (target < 0 || target >= draft.pages.length) return
    updateDraft((prev) => {
      const nextPages = [...prev.pages]
      ;[nextPages[safePageIndex], nextPages[target]] = [
        nextPages[target],
        nextPages[safePageIndex],
      ]
      return { ...prev, pages: nextPages }
    })
    setPageIndex(target)
  }

  const handleUploadNewPhoto = async (event) => {
    if (!sourceMemory) return
    const added = await addMediaToMemory(sourceMemory.id, event.target.files)
    event.target.value = ''
    if (added.length > 0) {
      updateCurrentPage({
        mediaIds: [...(currentPage.mediaIds || []), ...added.map((m) => m.id)],
      })
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col bg-[#221a2d]/50 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={`Memory Book: ${draft.title}`}
    >
      {/* Top toolbar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-sand/80 bg-cream-sidebar px-4 py-3 shadow-sm sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-peach-soft text-[#c15d3e]">
            <BookOpen className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold text-ink sm:text-lg">
              {draft.title}
            </h1>
            <p className="text-[11.5px] font-medium text-ink-soft">
              {draft.pages.length} pages · {draft.status}
              {isDirty
                ? ' · Unsaved changes'
                : draft.isUnsavedDraft
                  ? ' · Not saved yet'
                  : ' · Saved'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Read / Edit mode toggle */}
          <div className="inline-flex rounded-full border border-sand/80 bg-white p-1">
            <button
              type="button"
              onClick={() => setActiveBookEditMode(false)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition-all ${
                !activeBookEditMode
                  ? 'bg-lavender-soft text-violet-brand'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Read
            </button>
            <button
              type="button"
              onClick={() => setActiveBookEditMode(true)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition-all ${
                activeBookEditMode
                  ? 'bg-lavender-soft text-violet-brand'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <PenLine className="h-3.5 w-3.5" />
              Edit Book
            </button>
          </div>

          <Button
            size="sm"
            variant={isDirty || draft.isUnsavedDraft ? 'primary' : 'soft'}
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? (
              'Saving…'
            ) : isDirty || draft.isUnsavedDraft ? (
              <>
                <Save className="h-4 w-4" />
                {draft.isUnsavedDraft ? 'Save Memory Book' : 'Save'}
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                Saved
              </>
            )}
          </Button>

          <button
            type="button"
            onClick={closeMemoryBook}
            aria-label="Close Memory Book"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-sand/80 bg-white text-ink-muted hover:bg-lavender-soft hover:text-violet-brand"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>
      </header>

      {/* Main studio body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Book stage */}
        <div
          ref={stageScrollRef}
          className="canvas-wash flex flex-1 flex-col items-center overflow-y-auto px-4 py-6 sm:px-8"
        >
          <div className="w-full max-w-3xl">
            <BookPageCanvas
              page={currentPage}
              book={draft}
              resolveMedia={resolveMedia}
              pageNumber={safePageIndex + 1}
              totalPages={draft.pages.length}
              direction={direction}
            />

            {/* Page-turning controls */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleGoToPage(safePageIndex - 1)}
                disabled={safePageIndex === 0}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous page
              </Button>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {draft.pages.map((pg, idx) => (
                  <button
                    key={pg.id}
                    type="button"
                    onClick={() => handleGoToPage(idx)}
                    title={`Page ${idx + 1}: ${pg.heading}`}
                    aria-label={`Go to page ${idx + 1}`}
                    className={`h-2.5 rounded-full transition-all ${
                      idx === safePageIndex
                        ? 'w-7 bg-violet-brand'
                        : 'w-2.5 bg-sand hover:bg-violet-brand/45'
                    }`}
                  />
                ))}
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleGoToPage(safePageIndex + 1)}
                disabled={safePageIndex === draft.pages.length - 1}
              >
                Next page
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Live Editor Panel (visible in Edit Book mode) */}
        {activeBookEditMode && (
          <aside className="w-full max-w-[360px] shrink-0 overflow-y-auto border-l border-sand/80 bg-cream-sidebar p-5 space-y-6">
            {/* Book metadata */}
            <section className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-ink-soft">
                Book Details
              </h2>
              <div>
                <FieldLabel htmlFor="book-title-input">Book title</FieldLabel>
                <Input
                  id="book-title-input"
                  value={draft.title}
                  onChange={(e) =>
                    updateDraft((prev) => ({ ...prev, title: e.target.value }))
                  }
                />
              </div>
              <div>
                <FieldLabel htmlFor="book-subtitle-input">Subtitle</FieldLabel>
                <Input
                  id="book-subtitle-input"
                  value={draft.subtitle || ''}
                  onChange={(e) =>
                    updateDraft((prev) => ({ ...prev, subtitle: e.target.value }))
                  }
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink-muted">Status</span>
                <div className="inline-flex rounded-full border border-sand/80 bg-white p-0.5">
                  {['Draft', 'Published'].map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => updateDraft((prev) => ({ ...prev, status }))}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        draft.status === status
                          ? 'bg-lavender-soft text-violet-brand'
                          : 'text-ink-muted'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className="mb-1.5 block text-xs font-semibold text-ink-muted">
                  Paper theme
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {BOOK_THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => updateDraft((prev) => ({ ...prev, theme: t.id }))}
                      className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all ${
                        draft.theme === t.id
                          ? 'border-violet-brand bg-white text-violet-brand shadow-xs'
                          : 'border-sand/80 bg-white/70 text-ink-muted hover:bg-white'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/10"
                        style={{ backgroundColor: t.dot }}
                      />
                      <span className="truncate">{t.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Current page editor */}
            <section className="space-y-3 border-t border-sand/70 pt-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-ink-soft">
                  Page {safePageIndex + 1} Settings
                </h2>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMovePageOrder(-1)}
                    disabled={safePageIndex === 0}
                    title="Move page earlier"
                    aria-label="Move page earlier"
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-sand bg-white text-ink-muted disabled:opacity-40 hover:text-violet-brand"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMovePageOrder(1)}
                    disabled={safePageIndex === draft.pages.length - 1}
                    title="Move page later"
                    aria-label="Move page later"
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-sand bg-white text-ink-muted disabled:opacity-40 hover:text-violet-brand"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteCurrentPage}
                    disabled={draft.pages.length <= 1}
                    title="Delete page"
                    aria-label="Delete page"
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-sand bg-white text-ink-muted disabled:opacity-40 hover:bg-[#fdeae8] hover:text-[#b43c36]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <FieldLabel htmlFor="page-layout-select">Page layout</FieldLabel>
                <Select
                  id="page-layout-select"
                  value={currentPage.layout}
                  onChange={(e) => updateCurrentPage({ layout: e.target.value })}
                >
                  {PAGE_LAYOUTS.map((layout) => (
                    <option key={layout.id} value={layout.id}>
                      {layout.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <FieldLabel htmlFor="page-heading-input">Heading</FieldLabel>
                <Input
                  id="page-heading-input"
                  value={currentPage.heading}
                  onChange={(e) => updateCurrentPage({ heading: e.target.value })}
                  placeholder="Add a page heading"
                />
              </div>

              <div>
                <FieldLabel htmlFor="page-body-input">
                  {currentPage.layout === 'notes' ? 'Personal notes' : 'Story / description'}
                </FieldLabel>
                <Textarea
                  id="page-body-input"
                  rows={4}
                  value={currentPage.body || ''}
                  onChange={(e) => updateCurrentPage({ body: e.target.value })}
                  placeholder={
                    currentPage.layout === 'notes'
                      ? 'Add your own notes'
                      : 'Add your own story or description'
                  }
                />
              </div>
            </section>

            {/* Photos on this page (references original My Gallery media) */}
            <section className="space-y-3 border-t border-sand/70 pt-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-ink-soft">
                  Photos on Page
                </h2>
                {sourceMemory && (
                  <>
                    <input
                      ref={uploadInputRef}
                      type="file"
                      accept="image/*,video/*"
                      multiple
                      className="hidden"
                      onChange={handleUploadNewPhoto}
                    />
                    <button
                      type="button"
                      onClick={() => uploadInputRef.current?.click()}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-violet-brand hover:underline"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      Upload new
                    </button>
                  </>
                )}
              </div>

              <p className="flex items-start gap-1.5 rounded-xl bg-mint-soft/75 px-3 py-2 text-[11px] leading-relaxed text-[#2d5a38]">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Removing a photo here only updates this book page. Original files remain safe in <strong>My Gallery</strong>.
                </span>
              </p>

              {/* Selected photos reorder & captions */}
              {(currentPage.mediaIds || []).length > 0 && (
                <div className="space-y-2">
                  {currentPage.mediaIds.map((mediaId, idx) => {
                    const item = resolveMedia(mediaId)
                    if (!item) return null
                    return (
                      <div
                        key={mediaId}
                        className="rounded-2xl border border-sand/80 bg-white p-2.5 space-y-2"
                      >
                        <div className="flex items-center gap-2">
                          <img
                            src={item.url}
                            crossOrigin={getMediaCrossOrigin(item.url)}
                            alt={item.name}
                            className="h-10 w-10 shrink-0 rounded-lg object-cover bg-cream-deep"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-ink">
                              {item.name}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleMoveMedia(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Move photo up"
                            className="flex h-6 w-6 items-center justify-center rounded-md border border-sand text-ink-muted disabled:opacity-35 hover:text-violet-brand"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveMedia(idx, 1)}
                            disabled={idx === currentPage.mediaIds.length - 1}
                            aria-label="Move photo down"
                            className="flex h-6 w-6 items-center justify-center rounded-md border border-sand text-ink-muted disabled:opacity-35 hover:text-violet-brand"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleMediaOnPage(mediaId)}
                            aria-label="Remove photo from page"
                            title="Remove from page (keeps original in My Gallery)"
                            className="flex h-6 w-6 items-center justify-center rounded-md border border-sand text-ink-muted hover:bg-[#fdeae8] hover:text-[#b43c36]"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={currentPage.captions?.[mediaId] ?? ''}
                          onChange={(e) => handleCaptionChange(mediaId, e.target.value)}
                          placeholder="Add a caption for this photo..."
                          className="h-8 w-full rounded-xl border border-sand/75 bg-cream/60 px-2.5 text-xs text-ink placeholder:text-ink-soft"
                        />
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Original gallery media picker */}
              {galleryPool.length > 0 && (
                <div>
                  <span className="mb-1.5 block text-[11px] font-semibold text-ink-soft">
                    From this memory&apos;s Gallery (tap to add/remove)
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {galleryPool.map((item) => {
                      const active = (currentPage.mediaIds || []).includes(item.id)
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleToggleMediaOnPage(item.id)}
                          title={item.name}
                          className={`relative aspect-square overflow-hidden rounded-xl border-2 transition-all ${
                            active
                              ? 'border-violet-brand ring-2 ring-violet-brand/20'
                              : 'border-transparent opacity-65 hover:opacity-100'
                          }`}
                        >
                          {item.type === 'video' ? (
                            <video
                              src={item.url}
                              crossOrigin={getMediaCrossOrigin(item.url)}
                              muted
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <img
                              src={item.url}
                              crossOrigin={getMediaCrossOrigin(item.url)}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          )}
                          {active && (
                            <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-violet-brand text-white">
                              <Check className="h-2.5 w-2.5" strokeWidth={3} />
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </section>

            {/* Add new page */}
            <section className="space-y-2.5 border-t border-sand/70 pt-5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-ink-soft">
                Add New Page
              </h2>
              <div className="flex gap-2">
                <Select
                  value={newPageLayout}
                  onChange={(e) => setNewPageLayout(e.target.value)}
                  className="flex-1"
                >
                  {PAGE_LAYOUTS.map((layout) => (
                    <option key={layout.id} value={layout.id}>
                      {layout.label}
                    </option>
                  ))}
                </Select>
                <Button size="sm" onClick={handleAddPage} className="h-[42px] shrink-0">
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>
            </section>
          </aside>
        )}
      </div>
    </div>
  )
}
