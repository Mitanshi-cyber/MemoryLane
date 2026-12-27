import { useState } from 'react'
import Sidebar from '../components/navigation/Sidebar'
import TopBar from '../components/navigation/TopBar'
import AddMemoryModal from '../components/memories/AddMemoryModal'
import MemoryDetailModal from '../components/memories/MemoryDetailModal'
import MemoryBookStudio from '../components/books/MemoryBookStudio'
import { useMemories } from '../hooks/useMemories'

export default function AppLayout({ title, subtitle, displayTitle = false, children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { toastMessage } = useMemories()

  return (
    <div className="canvas-wash min-h-screen text-ink">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <main className="min-h-screen lg:pl-[248px]">
        <div className="mx-auto max-w-[1180px] px-4 py-5 sm:px-7 sm:py-7 lg:px-9 lg:py-8">
          <TopBar
            title={title}
            subtitle={subtitle}
            displayTitle={displayTitle}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />
          {children}
        </div>
      </main>

      <AddMemoryModal />
      <MemoryDetailModal />
      <MemoryBookStudio />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-full border border-violet-brand/20 bg-ink px-5 py-3 text-sm font-medium text-white shadow-xl animate-pop-in"
        >
          <span className="h-2 w-2 rounded-full bg-[#8CD5B0]" />
          {toastMessage}
        </div>
      )}
    </div>
  )
}
