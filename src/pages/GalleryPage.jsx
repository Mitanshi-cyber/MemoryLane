import { useState, useMemo } from 'react'
import { Images, Film, ShieldCheck, Plus, Calendar, MapPin } from 'lucide-react'
import AppLayout from '../layouts/AppLayout'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import EmptyState from '../components/ui/EmptyState'
import { useMemories } from '../hooks/useMemories'
import { formatShortMonthYear } from '../utils/formatDate'
import { getMediaCrossOrigin } from '../services/api'

const FILTERS = [
  { id: 'all', label: 'All Media' },
  { id: 'image', label: 'Photos' },
  { id: 'video', label: 'Videos' },
]

export default function GalleryPage() {
  const { memories, openAddModal, openMemoryDetail } = useMemories()
  const [filter, setFilter] = useState('all')

  const galleryItems = useMemo(() => {
    const items = []
    memories.forEach((memory) => {
      if (memory.savedToGallery === false) return
      const mediaList = memory.media?.length
        ? memory.media
        : memory.coverImage
          ? [{ id: `${memory.id}-cover`, type: 'image', url: memory.coverImage, name: memory.title }]
          : []

      mediaList.forEach((m) => {
        if (filter === 'all' || m.type === filter) {
          items.push({
            ...m,
            memory,
          })
        }
      })
    })
    return items
  }, [memories, filter])

  return (
    <AppLayout
      title="My Gallery"
      subtitle="Your original, untouched photo & video preservation library."
    >
      <div className="space-y-6">
        {/* Clear separation callout */}
        <div className="flex flex-col gap-3 rounded-3xl border border-sand/75 bg-white/85 px-5 py-4 shadow-[var(--shadow-soft)] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-lavender-soft text-violet-brand">
              <ShieldCheck className="h-5 w-5" strokeWidth={2.1} />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">Original media library</p>
              <p className="text-xs leading-relaxed text-ink-muted">
                Every photo and video uploaded here is kept separate from your
                editable storytelling layouts inside Memory Books.
              </p>
            </div>
          </div>
          <Button size="sm" onClick={openAddModal} className="shrink-0">
            <Plus className="h-4 w-4" strokeWidth={2.4} />
            Add Media
          </Button>
        </div>

        {/* Media filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-sand/80 bg-white p-1 shadow-xs">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-all ${
                  filter === item.id
                    ? 'bg-lavender-soft text-violet-brand'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <p className="text-sm font-medium text-ink-soft">
            {galleryItems.length} preserved {galleryItems.length === 1 ? 'item' : 'items'}
          </p>
        </div>

        {galleryItems.length === 0 ? (
          <EmptyState
            icon={filter === 'video' ? Film : Images}
            title={filter === 'video' ? 'No videos yet' : 'Your gallery is quiet'}
            description="Add a memory with photos or videos to begin your original, personal media library."
            actionLabel="Add Your First Memory"
            onAction={openAddModal}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {galleryItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openMemoryDetail(item.memory)}
                className="group overflow-hidden rounded-[24px] border border-sand/60 bg-white p-2 text-left shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[18px] bg-cream-deep">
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
                      alt={item.memory.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  )}
                  <div className="absolute right-2.5 top-2.5">
                    <Badge category={item.memory.category} />
                  </div>
                  {item.type === 'video' && (
                    <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white">
                      <Film className="h-3 w-3" />
                      Video
                    </span>
                  )}
                </div>
                <div className="px-2 pb-1.5 pt-3">
                  <p className="truncate text-sm font-bold text-ink group-hover:text-violet-brand transition-colors">
                    {item.memory.title}
                  </p>
                  <div className="mt-1 flex items-center gap-3 text-xs font-medium text-ink-soft">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatShortMonthYear(item.memory.date)}
                    </span>
                    {item.memory.location && (
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{item.memory.location}</span>
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
