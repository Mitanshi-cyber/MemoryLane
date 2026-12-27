import { useRef } from 'react'
import { ArrowRight, Calendar, MapPin, Film, Image as ImageIcon, Plus } from 'lucide-react'
import Badge from '../ui/Badge'
import { formatShortMonthYear } from '../../utils/formatDate'
import { useMemories } from '../../hooks/useMemories'
import { getMediaCrossOrigin } from '../../services/api'

export default function MemoryCard({ memory, onSelect }) {
  const { addMediaToMemory } = useMemories()
  const fileInputRef = useRef(null)

  const mediaCount = memory.media?.length || (memory.coverImage ? 1 : 0)
  const hasVideo = memory.media?.some((m) => m.type === 'video')

  const handleQuickAddClick = (event) => {
    event.stopPropagation()
    fileInputRef.current?.click()
  }

  const handleFilesSelected = (event) => {
    event.stopPropagation()
    addMediaToMemory(memory.id, event.target.files)
    event.target.value = ''
  }

  return (
    <article
      onClick={() => onSelect(memory)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(memory)
        }
      }}
      className="group flex flex-col overflow-hidden rounded-[26px] border border-sand/55 bg-white p-2.5 shadow-[var(--shadow-card)] transition-all duration-250 hover:-translate-y-1 hover:border-violet-brand/25 hover:shadow-[var(--shadow-card-hover)] focus-visible:outline-violet-brand cursor-pointer"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        className="hidden"
        onClick={(e) => e.stopPropagation()}
        onChange={handleFilesSelected}
      />

      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[20px] bg-cream-deep">
        <img
          src={memory.coverImage}
          crossOrigin={getMediaCrossOrigin(memory.coverImage)}
          alt={memory.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute right-3 top-3">
          <Badge category={memory.category} />
        </div>

        {/* Media count badge */}
        <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#20182b]/65 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
          {hasVideo ? (
            <Film className="h-3 w-3" />
          ) : (
            <ImageIcon className="h-3 w-3" />
          )}
          <span>{mediaCount}</span>
        </div>

        {/* Quick '+' button to add more photos/videos directly to this memory */}
        <button
          type="button"
          onClick={handleQuickAddClick}
          title="Add more photos or videos"
          aria-label={`Add more photos to ${memory.title}`}
          className="absolute bottom-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-violet-brand shadow-md backdrop-blur-sm transition-all duration-200 hover:scale-110 hover:bg-violet-brand hover:text-white active:scale-95"
        >
          <Plus className="h-4 w-4" strokeWidth={2.6} />
        </button>
      </div>

      <div className="flex flex-1 items-end justify-between gap-3 px-2.5 pb-2 pt-3.5">
        <div className="min-w-0">
          <h3 className="truncate text-[16px] font-bold tracking-tight text-ink transition-colors group-hover:text-violet-brand">
            {memory.title}
          </h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] font-medium text-ink-soft">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              {formatShortMonthYear(memory.date)}
            </span>
            {memory.location && (
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{memory.location}</span>
              </span>
            )}
          </div>
        </div>

        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lavender-soft/65 text-violet-brand transition-all duration-200 group-hover:translate-x-0.5 group-hover:bg-violet-brand group-hover:text-white"
          aria-hidden="true"
        >
          <ArrowRight className="h-4 w-4" strokeWidth={2.3} />
        </span>
      </div>
    </article>
  )
}
