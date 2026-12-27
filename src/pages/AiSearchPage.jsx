import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Sparkles, Search } from 'lucide-react'
import AppLayout from '../layouts/AppLayout'
import MemoryCard from '../components/memories/MemoryCard'
import EmptyState from '../components/ui/EmptyState'
import { useMemories } from '../hooks/useMemories'

export default function AiSearchPage() {
  const { memories, openMemoryDetail, openAddModal } = useMemories()
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    if (!trimmed) return memories
    return memories.filter((m) => {
      const haystack = [
        m.title,
        m.description,
        m.location,
        m.category,
        ...(m.tags || []),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(trimmed)
    })
  }, [memories, query])

  const suggestions = useMemo(() => {
    const candidates = memories.flatMap((memory) => [
      memory.location,
      ...(memory.tags || []),
    ])
    return Array.from(
      new Set(candidates.map((value) => value?.trim()).filter(Boolean)),
    ).slice(0, 5)
  }, [memories])

  const applyQuery = (value) => {
    setQuery(value)
    if (value.trim()) {
      setSearchParams({ q: value.trim() })
    } else {
      setSearchParams({})
    }
  }

  return (
    <AppLayout
      title="AI Memory Search"
      subtitle="Search across your personal memories by title, place, tag, or feeling."
    >
      <div className="space-y-6">
        <div className="flex items-center rounded-full border border-sand/85 bg-white p-1.5 shadow-[var(--shadow-card)] focus-within:border-violet-brand/45">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center pl-1 text-violet-brand">
            <Sparkles className="h-5 w-5" />
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => applyQuery(e.target.value)}
            placeholder={memories.length ? "Try a place, person, or feeling..." : 'Add a memory before searching'}
            aria-label="Search memories"
            disabled={memories.length === 0}
            className="h-11 min-w-0 flex-1 bg-transparent px-1 text-[15px] text-ink placeholder:text-ink-soft focus:outline-none"
          />
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lavender-soft text-violet-brand">
            <Search className="h-4.5 w-4.5" />
          </span>
        </div>

        {memories.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="Add memories before you search"
            description="Once you save a moment, you can find it here by its title, place, tags, or story."
            actionLabel="Add Your First Memory"
            onAction={openAddModal}
          />
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              {suggestions.length > 0 && (
                <>
                  <span className="text-xs font-semibold text-ink-soft">Try:</span>
                  {suggestions.map((word) => (
                    <button
                      key={word}
                      type="button"
                      onClick={() => applyQuery(word)}
                      className="rounded-full border border-sand/80 bg-white px-3 py-1 text-xs font-semibold text-ink-muted transition-colors hover:border-violet-brand/35 hover:text-violet-brand"
                    >
                      {word}
                    </button>
                  ))}
                </>
              )}
              {query && (
                <button
                  type="button"
                  onClick={() => applyQuery('')}
                  className="ml-auto text-xs font-semibold text-violet-brand hover:underline"
                >
                  Clear filter
                </button>
              )}
            </div>

            <p className="text-xs text-ink-soft">
              Local instant search preview is active now. Semantic AI memory search will be wired up in a future milestone.
            </p>

            {results.length === 0 ? (
              <EmptyState
                icon={Search}
                title="No matching memories"
                description={`We couldn't find any memories matching "${query}". Try another keyword or clear your filter.`}
                actionLabel="Show all memories"
                onAction={() => applyQuery('')}
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {results.map((memory) => (
                  <MemoryCard
                    key={memory.id}
                    memory={memory}
                    onSelect={openMemoryDetail}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </AppLayout>
  )
}
