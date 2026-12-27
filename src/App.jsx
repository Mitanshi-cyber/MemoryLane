import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { MemoryProvider } from './context/MemoryContext'
import AuthPage from './pages/AuthPage'
import DashboardPage from './pages/DashboardPage'
import GalleryPage from './pages/GalleryPage'
import MemoryBooksPage from './pages/MemoryBooksPage'
import TimelinePage from './pages/TimelinePage'
import AiSearchPage from './pages/AiSearchPage'
import CollectionsPage from './pages/CollectionsPage'
import SettingsPage from './pages/SettingsPage'
import { authClient } from './services/authClient'

function MemoryLaneRoutes() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/gallery" element={<GalleryPage />} />
      <Route path="/memory-books" element={<MemoryBooksPage />} />
      <Route path="/timeline" element={<TimelinePage />} />
      <Route path="/search" element={<AiSearchPage />} />
      <Route path="/collections" element={<CollectionsPage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function LoadingPage() {
  return (
    <main className="canvas-wash flex min-h-screen items-center justify-center px-5">
      <p role="status" className="rounded-full border border-white/80 bg-white/80 px-5 py-3 text-sm font-semibold text-ink-muted shadow-[var(--shadow-soft)]">
        Loading your MemoryLane space...
      </p>
    </main>
  )
}

function SessionRoutes() {
  const { data: session, isPending, error } = authClient.useSession()

  if (isPending) return <LoadingPage />
  if (error) {
    return (
      <Routes>
        <Route
          path="*"
          element={
            <AuthPage
              initialMessage="The MemoryLane server could not be reached. Start the backend and check its environment configuration, then retry."
            />
          }
        />
      </Routes>
    )
  }

  if (!session?.user) {
    return (
      <Routes>
        <Route path="/" element={<AuthPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    )
  }

  return (
    <MemoryProvider
      key={session.user.id}
      userId={session.user.id}
      sessionUser={session.user}
    >
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/memory-books" element={<MemoryBooksPage />} />
        <Route path="/timeline" element={<TimelinePage />} />
        <Route path="/search" element={<AiSearchPage />} />
        <Route path="/collections" element={<CollectionsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/sign-in" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MemoryProvider>
  )
}

export default function App() {
  const isPreview =
    window.location.pathname === '/preview' ||
    window.location.pathname.startsWith('/preview/')
  const canPreview = isPreview && import.meta.env.DEV
  const demoMode =
    canPreview &&
    new URLSearchParams(window.location.search).get('demo') === '1'

  return canPreview ? (
    <MemoryProvider
      key={demoMode ? 'demo-preview' : 'local-preview'}
      demoMode={demoMode}
      userId="local-preview"
    >
      <BrowserRouter basename="/preview">
        <MemoryLaneRoutes />
      </BrowserRouter>
    </MemoryProvider>
  ) : (
    <BrowserRouter>
      <SessionRoutes />
    </BrowserRouter>
  )
}
