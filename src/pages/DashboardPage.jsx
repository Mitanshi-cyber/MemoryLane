import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Sparkles,
  Search,
  Images,
  Mountain,
  BookOpen,
  Plus,
  Clock,
  FolderHeart,
  ArrowRight,
  BarChart3,
} from 'lucide-react'
import AppLayout from '../layouts/AppLayout'
import StatPill from '../components/memories/StatPill'
import MemoryCard from '../components/memories/MemoryCard'
import CollectionCard from '../components/memories/CollectionCard'
import OnThisDayCard from '../components/memories/OnThisDayCard'
import EmptyState from '../components/ui/EmptyState'
import { useMemories } from '../hooks/useMemories'
import { useGreeting } from '../hooks/useGreeting'

export default function DashboardPage() {
  const {
    user,
    memories,
    collections,
    stats,
    getCollectionCount,
    openAddModal,
    openMemoryDetail,
  } = useMemories()
  const greeting = useGreeting()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  const recentMemories = memories.slice(0, 3)
  const revisitMemory = memories.find((memory) => memory.isOnThisDay) || null

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const q = searchQuery.trim()
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search')
  }

  return (
    <AppLayout
      title={`${greeting}, ${user.name}`}
      subtitle="A little space for all the moments that matter."
      displayTitle
    >
      <div className="space-y-7 sm:space-y-8">
        {/* AI Memory Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="relative flex items-center rounded-full border border-sand/85 bg-white/95 p-1.5 shadow-[var(--shadow-card)] transition-shadow focus-within:border-violet-brand/40 focus-within:shadow-[var(--shadow-card-hover)]"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center pl-1 text-violet-brand">
            <Sparkles className="h-[19px] w-[19px]" strokeWidth={2.1} />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Ask anything about your memories..."
            aria-label="Search your memories"
            className="h-10 min-w-0 flex-1 bg-transparent px-1.5 text-[15px] text-ink placeholder:text-ink-soft focus:outline-none"
          />
          <kbd className="mr-2 hidden items-center gap-0.5 rounded-lg border border-sand/90 bg-cream px-2 py-1 text-[11px] font-semibold text-ink-soft sm:inline-flex">
            ⌘ K
          </kbd>
          <button
            type="submit"
            aria-label="Search memories"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lavender-soft text-violet-brand transition-colors hover:bg-violet-brand hover:text-white"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={2.2} />
          </button>
        </form>

        {/* Stats row + Quick Add Memory CTA */}
        <section aria-labelledby="stats-heading">
          <div className="mb-3 flex items-center gap-2">
            <BarChart3 className="h-4.5 w-4.5 text-ink-muted" strokeWidth={2.1} />
            <h2
              id="stats-heading"
              className="text-[16px] font-bold tracking-tight text-ink"
            >
              Your memories, at a glance
            </h2>
          </div>

          <div className="flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <StatPill
                icon={Images}
                value={stats.totalMemories}
                label="memories"
                bgClass="bg-lavender-soft/90"
                iconBgClass="bg-white/70"
                iconColorClass="text-violet-brand"
                onClick={() => navigate('/gallery')}
              />
              <StatPill
                icon={Mountain}
                value={stats.adventures}
                label="adventures"
                bgClass="bg-mint-soft/95"
                iconBgClass="bg-white/70"
                iconColorClass="text-[#2e7a52]"
                onClick={() => navigate('/collections?id=adventures')}
              />
              <StatPill
                icon={BookOpen}
                value={stats.memoryBooks}
                label="memory books"
                bgClass="bg-peach-soft/95"
                iconBgClass="bg-white/70"
                iconColorClass="text-[#c15d3e]"
                onClick={() => navigate('/memory-books')}
              />
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-violet-brand px-6 text-[14.5px] font-semibold text-white shadow-[var(--shadow-button)] transition-all duration-200 hover:bg-violet-hover hover:-translate-y-0.5 active:scale-[0.985]"
            >
              <Plus className="h-4.5 w-4.5" strokeWidth={2.5} />
              <span>{memories.length === 0 ? 'Add Your First Memory' : 'Add Memory'}</span>
            </button>
          </div>
        </section>

        {/* Recently Added Memories */}
        <section aria-labelledby="recent-heading">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-ink-muted" strokeWidth={2.1} />
              <h2
                id="recent-heading"
                className="text-[19px] font-bold tracking-tight text-ink"
              >
                Recently added memories
              </h2>
            </div>
            {recentMemories.length > 0 && (
              <button
                type="button"
                onClick={() => navigate('/gallery')}
                className="inline-flex items-center gap-1 text-sm font-semibold text-violet-brand transition-all hover:gap-1.5"
              >
                <span>View all</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>

          {recentMemories.length === 0 ? (
            <EmptyState
              icon={Images}
              title="Your memory journey starts here."
              description="Capture your first special moment and keep it forever."
              actionLabel="Add Your First Memory"
              onAction={openAddModal}
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {recentMemories.map((memory) => (
                <MemoryCard
                  key={memory.id}
                  memory={memory}
                  onSelect={openMemoryDetail}
                />
              ))}
            </div>
          )}
        </section>

        {/* Bottom split: Recent Collections + On This Day */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <section
            aria-labelledby="collections-heading"
            className="xl:col-span-7"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FolderHeart className="h-5 w-5 text-ink-muted" strokeWidth={2.1} />
                <h2
                  id="collections-heading"
                  className="text-[19px] font-bold tracking-tight text-ink"
                >
                  Your collections
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/collections')}
                className="inline-flex items-center gap-1 text-sm font-semibold text-violet-brand transition-all hover:gap-1.5"
              >
                <span>Explore</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {collections.length === 0 ? (
              <EmptyState
                icon={FolderHeart}
                title="Your collections are waiting"
                description="Add a memory to start gathering the moments that matter to you."
                actionLabel="Add Memory"
                onAction={openAddModal}
              />
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {collections.map((collection) => (
                  <CollectionCard
                    key={collection.id}
                    collection={collection}
                    count={getCollectionCount(collection.id)}
                    onClick={() => navigate(`/collections?id=${collection.id}`)}
                  />
                ))}
              </div>
            )}
          </section>

          <div className="flex flex-col justify-end xl:col-span-5">
            <OnThisDayCard memory={revisitMemory} onRelive={openMemoryDetail} />
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
