import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Menu, ChevronDown, Settings, Sparkles } from 'lucide-react'
import { useMemories } from '../../hooks/useMemories'

export default function TopBar({ title, subtitle, onOpenMobileMenu, displayTitle = false }) {
  const { notifications, markAllNotificationsRead, user } = useMemories()
  const navigate = useNavigate()
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const notifRef = useRef(null)
  const profileRef = useRef(null)

  const unreadCount = notifications.filter((n) => !n.read).length

  useEffect(() => {
    function handleOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  return (
    <header className="mb-6 flex items-start justify-between gap-4 sm:mb-7">
      <div className="flex items-start gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-sand/80 bg-white/90 text-ink shadow-xs hover:bg-white lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          {displayTitle ? (
            <h1 className="flex flex-wrap items-center gap-2 font-display text-[32px] font-bold leading-tight tracking-tight text-ink sm:text-[42px]">
              <span>{title}</span>
              <Sparkles
                className="h-6 w-6 text-[#F2B73A] sm:h-7 sm:w-7"
                fill="#FCE393"
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </h1>
          ) : (
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {title}
            </h1>
          )}
          {subtitle && (
            <div className="mt-1 inline-flex flex-col">
              <p className="text-[14.5px] font-medium text-ink-muted sm:text-[15.5px]">
                {subtitle}
              </p>
              {displayTitle && (
                <svg
                  width="180"
                  height="8"
                  viewBox="0 0 180 8"
                  fill="none"
                  className="mt-1 opacity-80"
                  aria-hidden="true"
                >
                  <path
                    d="M2 5C18 1.5 34 7.5 50 4C66 0.5 82 7 98 3.8C114 0.8 130 6.8 146 3.5C160 1 170 4.8 178 3.5"
                    stroke="#F4C95D"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right actions: notification bell & user avatar */}
      <div className="flex shrink-0 items-center gap-2.5 pt-1">
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-sand/70 bg-white/85 text-ink-muted shadow-xs transition-colors hover:bg-white hover:text-ink"
          >
            <Bell className="h-[19px] w-[19px]" strokeWidth={1.9} />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#e85f5c] px-1 text-[10px] font-bold text-white ring-2 ring-cream">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-3xl border border-sand/80 bg-white p-3 shadow-[var(--shadow-card-hover)] animate-pop-in z-40">
              <div className="mb-2 flex items-center justify-between px-2 pt-1">
                <h2 className="text-sm font-bold text-ink">Reminders</h2>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-semibold text-violet-brand hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="space-y-1.5">
                {notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-2xl px-3 py-2.5 text-sm transition-colors ${
                      item.read ? 'bg-transparent' : 'bg-lavender-soft/65'
                    }`}
                  >
                    <p className="font-semibold text-ink">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                      {item.description}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-ink-soft">
                      {item.time}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex items-center gap-1.5 rounded-full border border-sand/70 bg-white/85 p-1 pr-2 shadow-xs transition-colors hover:bg-white"
            aria-label="Open profile menu"
          >
            <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-lavender-soft text-xs font-bold text-violet-brand">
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
            <ChevronDown className="h-3.5 w-3.5 text-ink-soft" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-sand/80 bg-white p-1.5 shadow-[var(--shadow-card-hover)] animate-pop-in z-40">
              <div className="border-b border-sand/60 px-3 py-2">
                <p className="text-sm font-bold text-ink">{user.fullName}</p>
                <p className="truncate text-xs text-ink-soft">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false)
                  navigate('/settings')
                }}
                className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-ink hover:bg-lavender-soft/60"
              >
                <Settings className="h-4 w-4 text-ink-muted" />
                Settings
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
