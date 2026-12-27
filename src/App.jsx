import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { MemoryProvider } from './context/MemoryContext'
import DashboardPage from './pages/DashboardPage'
import GalleryPage from './pages/GalleryPage'
import MemoryBooksPage from './pages/MemoryBooksPage'
import TimelinePage from './pages/TimelinePage'
import AiSearchPage from './pages/AiSearchPage'
import CollectionsPage from './pages/CollectionsPage'
import SettingsPage from './pages/SettingsPage'

export default function App() {
  return (
    <MemoryProvider>
      <BrowserRouter>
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
      </BrowserRouter>
    </MemoryProvider>
  )
}
