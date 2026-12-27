import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-2xl',
  headerSlot,
}) {
  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'modal-title' : undefined}
    >
      <div
        className="absolute inset-0 bg-[#231b2e]/35 backdrop-blur-[3px] animate-fade-in"
        onClick={onClose}
      />
      <div
        className={`relative z-10 flex max-h-[90vh] w-full ${maxWidth} flex-col overflow-hidden rounded-[28px] border border-sand/80 bg-cream shadow-[0_24px_70px_-15px_rgba(38,24,62,0.28)] animate-pop-in`}
      >
        {(title || headerSlot) && (
          <div className="flex items-start justify-between gap-4 border-b border-sand/65 bg-cream-sidebar/75 px-6 py-5 sm:px-7">
            <div className="min-w-0">
              {headerSlot}
              {title && (
                <h2
                  id="modal-title"
                  className="text-xl font-bold tracking-tight text-ink sm:text-2xl"
                >
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sand/80 bg-white text-ink-muted transition-colors hover:bg-lavender-soft hover:text-violet-brand"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        )}

        <div className="overflow-y-auto px-6 py-5 sm:px-7 sm:py-6">
          {children}
        </div>
      </div>
    </div>
  )
}
