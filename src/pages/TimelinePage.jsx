import { useMemo } from 'react'
import { Calendar, MapPin, Plus } from 'lucide-react'
import AppLayout from '../layouts/AppLayout'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import { useMemories } from '../hooks/useMemories'
import { formatFullDate } from '../utils/formatDate'
import { getMediaCrossOrigin } from '../services/api'

export default function TimelinePage() {
  const { memories, openMemoryDetail, openAddModal } = useMemories()

  const groupedByYear = useMemo(() => {
    const sorted = [...memories].sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    const map = new Map()
    sorted.forEach((memory) => {
      const year = memory.date ? memory.date.slice(0, 4) : 'Undated'
      if (!map.has(year)) map.set(year, [])
      map.get(year).push(memory)
    })
    return Array.from(map.entries())
  }, [memories])

  return (
    <AppLayout
      title="Timeline"
      subtitle="Walk back through your memories in chronological order."
    >
      <div className="space-y-8">
        <div className="flex justify-end">
          <Button size="sm" onClick={openAddModal}>
            <Plus className="h-4 w-4" strokeWidth={2.4} />
            Add Memory
          </Button>
        </div>

        {groupedByYear.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="Your timeline is waiting"
            description="Add a memory and it will find its place in your personal timeline."
            actionLabel="Add Your First Memory"
            onAction={openAddModal}
          />
        ) : groupedByYear.map(([year, items]) => (
          <section key={year} className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-lavender-soft px-4 py-1 text-sm font-extrabold text-violet-brand">
                {year}
              </span>
              <span className="h-px flex-1 bg-sand/75" />
            </div>

            <div className="space-y-4 border-l-2 border-lavender-soft pl-5 sm:pl-7">
              {items.map((memory) => (
                <button
                  key={memory.id}
                  type="button"
                  onClick={() => openMemoryDetail(memory)}
                  className="group relative flex w-full flex-col gap-4 rounded-3xl border border-sand/65 bg-white p-3.5 text-left shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)] sm:flex-row sm:items-center"
                >
                  <span
                    className="absolute -left-[27px] top-7 h-3.5 w-3.5 rounded-full border-2 border-cream bg-violet-brand sm:-left-[35px]"
                    aria-hidden="true"
                  />
                  <div className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-2xl bg-cream-deep sm:w-44">
                    <img
                      src={memory.coverImage}
                      crossOrigin={getMediaCrossOrigin(memory.coverImage)}
                      alt={memory.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <Badge category={memory.category} />
                    <h3 className="text-lg font-bold text-ink group-hover:text-violet-brand transition-colors">
                      {memory.title}
                    </h3>
                    {memory.description && (
                      <p className="line-clamp-2 text-sm text-ink-muted">
                        {memory.description}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-medium text-ink-soft">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatFullDate(memory.date)}
                      </span>
                      {memory.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {memory.location}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </AppLayout>
  )
}
