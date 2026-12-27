import { CalendarHeart, ArrowRight } from 'lucide-react'
import { getMediaCrossOrigin } from '../../services/api'

export default function OnThisDayCard({ memory, onRelive }) {
  if (!memory) return null

  return (
    <section
      aria-labelledby="on-this-day-heading"
      className="relative flex flex-col justify-between overflow-hidden rounded-[26px] border border-[#dcd0f5] bg-lavender-card p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      {/* Subtle decorative circle wash */}
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/35"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-12 left-8 h-32 w-32 rounded-full bg-[#dfd1fb]/55"
        aria-hidden="true"
      />

      <div className="relative z-10 mb-4 flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/75 text-violet-brand">
          <CalendarHeart className="h-4 w-4" strokeWidth={2.2} />
        </span>
        <h2
          id="on-this-day-heading"
          className="text-[17px] font-bold tracking-tight text-ink"
        >
          On this day
        </h2>
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center gap-5 sm:flex-row sm:items-center">
        {/* Taped Polaroid frame */}
        <button
          type="button"
          onClick={() => onRelive(memory)}
          className="group relative w-[156px] shrink-0 -rotate-3 rounded-md bg-white p-2 pb-5 shadow-[0_10px_24px_-6px_rgba(45,28,74,0.22)] transition-transform duration-300 hover:rotate-0 hover:scale-[1.03]"
          aria-label={`Relive memory: ${memory.title}`}
        >
          {/* Soft washi tape accent */}
          <span
            className="absolute -top-2.5 left-1/2 h-4 w-12 -translate-x-1/2 rotate-2 rounded-[2px] bg-[#edd69f]/85 shadow-2xs"
            aria-hidden="true"
          />
          <div className="aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-cream-deep">
            <img
              src={memory.coverImage}
              crossOrigin={getMediaCrossOrigin(memory.coverImage)}
              alt={memory.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <p className="mt-2 truncate text-center font-display text-[13px] font-bold text-ink-muted">
            {memory.location || 'A favorite moment'}
          </p>
        </button>

        <div className="flex flex-1 flex-col items-center text-center sm:items-start sm:text-left">
          <h3 className="font-display text-[23px] font-bold leading-snug text-ink">
            A year ago today...
          </h3>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-muted">
            You saved{' '}
            <span className="font-semibold text-ink">{memory.title}</span> — a
            moment worth revisiting.
          </p>
          <button
            type="button"
            onClick={() => onRelive(memory)}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-violet-brand px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-button)] transition-all duration-200 hover:bg-violet-hover hover:gap-2.5 active:scale-[0.98]"
          >
            <span>Relive memory</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>
      </div>
    </section>
  )
}
