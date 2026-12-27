import { useState, useRef, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Images,
  BookOpen,
  Clock,
  Sparkles,
  FolderHeart,
  Settings,
  Plus,
  ChevronDown,
  X,
} from 'lucide-react'
import BrandLogo from './BrandLogo'
import { useMemories } from '../../hooks/useMemories'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/gallery', label: 'My Gallery', icon: Images },
  { to: '/memory-books', label: 'Memory Books', icon: BookOpen },
  { to: '/timeline', label: 'Timeline', icon: Clock },
  { to: '/search', label: 'AI Memory Search', icon: Sparkles },
  { to: '/collections', label: 'Collections', icon: FolderHeart },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({ mobileOpen, onCloseMobile }) {
  const { collections, openAddModal, user } = useMemories()
  const navigate = useNavigate()
  const [spaceMenuOpen, setSpaceMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setSpaceMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const handleNavClick = () => {
    if (mobileOpen && onCloseMobile) onCloseMobile()
  }

  const sidebarContent = (
    <aside className="sidebar-wash flex h-full w-[248px] flex-col border-r border-sand/70 px-4 py-5 select-none">
      {/* Brand header */}
      <div className="relative flex items-center justify-center pb-4 pt-1">
        <NavLink
          to="/"
          onClick={handleNavClick}
          className="transition-transform duration-200 hover:scale-[1.02]"
          aria-label="Go to MemoryLane dashboard"
        >
          <BrandLogo />
        </NavLink>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="absolute right-0 top-0 flex h-8 w-8 items-center justify-center rounded-full text-ink-muted hover:bg-cream-deep lg:hidden"
        >
          <X className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* Prominent Add Memory CTA */}
      <button
        type="button"
        onClick={() => {
          handleNavClick()
          openAddModal()
        }}
        className="mb-4 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-violet-brand text-sm font-semibold text-white shadow-[var(--shadow-button)] transition-all duration-200 hover:bg-violet-hover active:scale-[0.985]"
      >
        <Plus className="h-4.5 w-4.5" strokeWidth={2.5} />
        <span>Add Memory</span>
      </button>

      {/* Main scrollable navigation */}
      <div className="flex-1 overflow-y-auto pr-0.5">
        <nav aria-label="Main navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={handleNavClick}
                className={({ isActive }) =>
                  `group flex items-center justify-between rounded-full px-3.5 py-2.5 text-[14px] font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-lavender-soft font-semibold text-violet-brand shadow-xs'
                      : 'text-ink-muted hover:bg-white/75 hover:text-ink'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                          isActive
                            ? 'text-violet-brand'
                            : 'text-ink-soft group-hover:text-ink'
                        }`}
                        strokeWidth={isActive ? 2.25 : 1.9}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {isActive && (
                      <span
                        className="h-2 w-2 shrink-0 rounded-full bg-violet-brand/75"
                        aria-hidden="true"
                      />
                    )}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* Quick collections list */}
        <div className="mt-6 border-t border-sand/65 pt-4">
          <div className="mb-2 flex items-center justify-between px-3">
            <span className="text-[12px] font-bold uppercase tracking-wider text-ink-soft">
              Collections
            </span>
            <button
              type="button"
              onClick={() => {
                handleNavClick()
                navigate('/collections')
              }}
              className="text-[11px] font-semibold text-violet-brand hover:underline"
            >
              See all
            </button>
          </div>
          <ul className="space-y-0.5">
            {collections.map((collection) => (
              <li key={collection.id}>
                <button
                  type="button"
                  onClick={() => {
                    handleNavClick()
                    navigate(`/collections?id=${collection.id}`)
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13.5px] font-medium text-ink-muted transition-colors hover:bg-white/75 hover:text-ink"
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: collection.dotColor }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{collection.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* User profile / space switcher */}
      <div className="relative mt-4 pt-2" ref={menuRef}>
        {spaceMenuOpen && (
          <div className="absolute bottom-full left-0 right-0 mb-2 rounded-2xl border border-sand/80 bg-white p-1.5 shadow-[var(--shadow-card)] animate-pop-in">
            <button
              type="button"
              onClick={() => {
                setSpaceMenuOpen(false)
                handleNavClick()
                navigate('/settings')
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-ink hover:bg-lavender-soft/60"
            >
              <Settings className="h-4 w-4 text-ink-muted" />
              Space Settings
            </button>
            <button
              type="button"
              onClick={() => {
                setSpaceMenuOpen(false)
                handleNavClick()
                navigate('/gallery')
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-ink hover:bg-lavender-soft/60"
            >
              <Images className="h-4 w-4 text-ink-muted" />
              Open My Gallery
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={() => setSpaceMenuOpen((prev) => !prev)}
          className="flex w-full items-center gap-3 rounded-2xl border border-white/80 bg-white/75 px-3 py-2.5 text-left shadow-[var(--shadow-soft)] backdrop-blur-sm transition-all hover:bg-white"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-lavender-soft text-sm font-bold text-violet-brand ring-2 ring-white">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="h-full w-full object-cover"
              />
            ) : (
              user.initials
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold text-ink-soft">
              Your space
            </p>
            <p className="truncate text-sm font-bold text-ink">{user.name}</p>
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-ink-soft transition-transform ${
              spaceMenuOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>
    </aside>
  )

  return (
    <>
      {/* Desktop persistent sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block">
        {sidebarContent}
      </div>

      {/* Mobile slide-in drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#231b2e]/30 backdrop-blur-[2px] animate-fade-in"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  )
}
