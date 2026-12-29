import { useState } from 'react'
import {
  BookOpen,
  PenLine,
  FileText,
  Sparkles,
  Trash2,
  Images,
  Plus,
} from 'lucide-react'
import AppLayout from '../layouts/AppLayout'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import EmptyState from '../components/ui/EmptyState'
import { useMemories } from '../hooks/useMemories'
import { getBookTheme } from '../utils/bookGenerator'
import { getMediaCrossOrigin } from '../services/api'
import AiMemoryBookCreator from '../components/books/AiMemoryBookCreator'

export default function MemoryBooksPage() {
  const {
    isRemote,
    memories,
    memoryBooks,
    resolveMedia,
    openMemoryBook,
    openMemoryBookDraft,
    createBookForMemory,
    deleteMemoryBook,
    openAddModal,
  } = useMemories()
  const [pickerOpen, setPickerOpen] = useState(false)
  const [aiCreatorOpen, setAiCreatorOpen] = useState(false)

  const continueManually = () => {
    setAiCreatorOpen(false)
    if (memories.length === 0) openAddModal()
    else setPickerOpen(true)
  }

  const memoriesWithoutBook = memories.filter(
    (memory) => !memoryBooks.some((book) => book.memoryId === memory.id),
  )

  return (
    <AppLayout
      title="Memory Books"
      subtitle="A separate, editable storytelling space to craft chapters from your moments."
    >
      <div className="space-y-6">
        {/* Distinct storytelling banner */}
        <div className="flex flex-col gap-3 rounded-3xl border border-[#f2d6ca] bg-peach-soft/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-[#c15d3e]">
              <BookOpen className="h-5 w-5" strokeWidth={2.1} />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">Curated storytelling studio</p>
              <p className="text-xs leading-relaxed text-ink-muted">
                Memory Books reference your original media in My Gallery. Editing,
                rearranging, or deleting a book never alters original photos or videos.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {isRemote && (
              <Button
                size="sm"
                onClick={() => setAiCreatorOpen(true)}
              >
                <Sparkles className="h-4 w-4" />
                AI draft
              </Button>
            )}
            <Button
              size="sm"
              variant="secondary"
              onClick={() => (memories.length === 0 ? openAddModal() : setPickerOpen(true))}
            >
              <Plus className="h-4 w-4" strokeWidth={2.4} />
              New Book
            </Button>
          </div>
        </div>

        {/* Book shelf */}
        {memoryBooks.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title={memories.length === 0 ? 'Your first Memory Book starts with a memory' : 'No Memory Books yet'}
            description={
              memories.length === 0
                ? 'Capture a moment first, then turn its story and photos into a book.'
                : 'Choose a memory to arrange its original gallery photos into a separate, editable book.'
            }
            actionLabel={memories.length === 0 ? 'Add Your First Memory' : 'Create Memory Book'}
            onAction={() =>
              memories.length === 0 ? openAddModal() : setPickerOpen(true)
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {memoryBooks.map((book) => {
              const sourceMemory = memories.find((m) => m.id === book.memoryId)
              const coverMedia =
                resolveMedia(book.coverMediaId) || sourceMemory?.media?.[0] || null
              const coverUrl = coverMedia?.url || sourceMemory?.coverImage
              const theme = getBookTheme(book.theme)

              return (
                <article
                  key={book.id}
                  onClick={() => openMemoryBook(book.id, false)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      openMemoryBook(book.id, false)
                    }
                  }}
                  className="group flex flex-col overflow-hidden rounded-[26px] border border-sand/65 bg-white p-3 shadow-[var(--shadow-card)] transition-all duration-250 hover:-translate-y-1 hover:border-violet-brand/25 hover:shadow-[var(--shadow-card-hover)] cursor-pointer"
                >
                  <div
                    className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px]"
                    style={{ backgroundColor: theme.accentBg }}
                  >
                    {coverUrl ? (
                      <img
                        src={coverUrl}
                        crossOrigin={getMediaCrossOrigin(coverUrl)}
                        alt={book.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-ink-soft">
                        <BookOpen className="h-8 w-8" />
                      </div>
                    )}
                    <span
                      className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm ${
                        book.status === 'Draft'
                          ? 'bg-butter-soft/95 text-[#7a5514]'
                          : 'bg-mint-soft/95 text-[#2d6d3b]'
                      }`}
                    >
                      {book.status}
                    </span>
                    <span
                      className="absolute bottom-2.5 right-2.5 h-4 w-4 rounded-full border-2 border-white shadow-sm"
                      style={{ backgroundColor: theme.dot }}
                      title={theme.name}
                    />
                  </div>
                  <div className="flex flex-1 flex-col px-2 pb-2 pt-3.5">
                    <h2 className="font-display text-[23px] font-bold leading-snug text-ink group-hover:text-violet-brand transition-colors">
                      {book.title}
                    </h2>
                    <p className="mt-1 flex-1 text-sm leading-relaxed text-ink-muted">
                      {book.subtitle || 'A handcrafted MemoryLane picture book.'}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-sand/55 pt-3 text-xs font-medium text-ink-soft">
                      <span className="inline-flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5" />
                        {book.pages.length} {book.pages.length === 1 ? 'page' : 'pages'}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            openMemoryBook(book.id, true)
                          }}
                          className="inline-flex items-center gap-1 font-semibold text-violet-brand hover:underline"
                        >
                          <PenLine className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteMemoryBook(book.id)
                          }}
                          title="Delete book (keeps original photos in My Gallery)"
                          aria-label={`Delete ${book.title}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-ink-soft hover:bg-[#fdeae8] hover:text-[#b43c36]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <div className="flex items-center gap-2 rounded-2xl border border-dashed border-sand bg-white/60 px-4 py-3 text-xs text-ink-muted">
          <Sparkles className="h-4 w-4 shrink-0 text-violet-brand" />
          <span>
            Click any book above to flip through its pages or switch to <strong>Edit Book</strong> to customize layouts, captions, themes, and personal notes.
          </span>
        </div>
      </div>

      {/* Create book from memory picker modal */}
      <Modal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Create a Memory Book"
        subtitle="Pick a memory to automatically arrange its original gallery photos into a picture book."
        maxWidth="max-w-xl"
      >
        {memoriesWithoutBook.length === 0 ? (
          <EmptyState
            icon={Images}
            title="Every memory already has a book"
            description="Add a new memory with photos to craft another Memory Book."
            actionLabel="Add Memory"
            onAction={() => {
              setPickerOpen(false)
              openAddModal()
            }}
          />
        ) : (
          <div className="space-y-3">
            {memoriesWithoutBook.map((memory) => (
              <button
                key={memory.id}
                type="button"
                onClick={() => {
                  setPickerOpen(false)
                  createBookForMemory(memory.id, true)
                }}
                className="flex w-full items-center gap-3.5 rounded-2xl border border-sand/75 bg-white p-2.5 text-left transition-all hover:border-violet-brand/40 hover:bg-lavender-soft/35"
              >
                <img
                  src={memory.coverImage}
                  crossOrigin={getMediaCrossOrigin(memory.coverImage)}
                  alt={memory.title}
                  className="h-16 w-20 shrink-0 rounded-xl object-cover bg-cream-deep"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-ink">{memory.title}</p>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    {memory.media?.length || 0}{' '}
                    {(memory.media?.length || 0) === 1 ? 'photo' : 'photos'} · {memory.location || memory.category}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-violet-brand px-3.5 py-1.5 text-xs font-semibold text-white">
                  <Sparkles className="h-3.5 w-3.5" />
                  Create
                </span>
              </button>
            ))}
          </div>
        )}
      </Modal>
      <AiMemoryBookCreator
        key={aiCreatorOpen ? 'open' : 'closed'}
        isOpen={aiCreatorOpen}
        memories={memories}
        onClose={() => setAiCreatorOpen(false)}
        onContinueManually={continueManually}
        onDraftReady={(draft) => {
          setAiCreatorOpen(false)
          openMemoryBookDraft(draft)
        }}
      />
    </AppLayout>
  )
}
