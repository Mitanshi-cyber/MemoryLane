import { useSearchParams } from 'react-router-dom'
import AppLayout from '../layouts/AppLayout'
import CollectionCard from '../components/memories/CollectionCard'
import MemoryCard from '../components/memories/MemoryCard'
import EmptyState from '../components/ui/EmptyState'
import { FolderHeart } from 'lucide-react'
import { useMemories } from '../hooks/useMemories'

export default function CollectionsPage() {
  const { collections, memories, getCollectionCount, openMemoryDetail, openAddModal } = useMemories()
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedId = searchParams.get('id')

  const selectedCollection = collections.find((c) => c.id === selectedId)
  const filteredMemories = selectedCollection
    ? memories.filter((m) => m.collectionId === selectedCollection.id)
    : memories

  return (
    <AppLayout
      title="Collections"
      subtitle="Group meaningful memories around people, places, and seasons of life."
    >
      <div className="space-y-8">
        {collections.length === 0 ? (
          <EmptyState
            icon={FolderHeart}
            title="Your collections are waiting"
            description="Add memories to begin building a personal home for your favorite people, places, and moments."
            actionLabel="Add Memory"
            onAction={openAddModal}
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {collections.map((collection) => (
                <div
                  key={collection.id}
                  className={`rounded-[24px] p-0.5 transition-all ${
                    selectedId === collection.id
                      ? 'ring-2 ring-violet-brand ring-offset-2 ring-offset-cream'
                      : ''
                  }`}
                >
                  <CollectionCard
                    collection={collection}
                    count={getCollectionCount(collection.id)}
                    onClick={() =>
                      setSearchParams(selectedId === collection.id ? {} : { id: collection.id })
                    }
                  />
                </div>
              ))}
            </div>

            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-ink">
                  {selectedCollection ? selectedCollection.name : 'All memories'}
                </h2>
                {selectedCollection && (
                  <button
                    type="button"
                    onClick={() => setSearchParams({})}
                    className="text-sm font-semibold text-violet-brand hover:underline"
                  >
                    Show all collections
                  </button>
                )}
              </div>

              {filteredMemories.length === 0 ? (
                <EmptyState
                  icon={FolderHeart}
                  title={`No memories in ${selectedCollection?.name || 'this collection'} yet`}
                  description="Add a new memory and assign it to this collection to see it appear here."
                  actionLabel="Add Memory"
                  onAction={openAddModal}
                />
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredMemories.map((memory) => (
                    <MemoryCard
                      key={memory.id}
                      memory={memory}
                      onSelect={openMemoryDetail}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </AppLayout>
  )
}
