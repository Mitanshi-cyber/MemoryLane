import { Calendar, MapPin, Heart, Sparkles, ImagePlus, Film } from 'lucide-react'
import { getBookTheme } from '../../utils/bookGenerator'
import { formatFullDate } from '../../utils/formatDate'
import { getMediaCrossOrigin } from '../../services/api'

function MediaFrame({ item, caption, className = '', imgClassName = 'object-cover' }) {
  if (!item) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sand/90 bg-white/60 text-ink-soft ${className}`}
      >
        <ImagePlus className="h-6 w-6 opacity-70" />
        <span className="text-xs font-medium">No photo placed yet</span>
      </div>
    )
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {item.type === 'video' ? (
        <>
          <video
            src={item.url}
            crossOrigin={getMediaCrossOrigin(item.url)}
            controls
            className={`h-full w-full bg-black ${imgClassName}`}
          />
          <span className="pointer-events-none absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white">
            <Film className="h-3 w-3" />
            Video
          </span>
        </>
      ) : (
        <img
          src={item.url}
          crossOrigin={getMediaCrossOrigin(item.url)}
          alt={caption || item.name || 'Memory photo'}
          className={`h-full w-full ${imgClassName}`}
        />
      )}
    </div>
  )
}

export default function BookPageCanvas({
  page,
  book,
  resolveMedia,
  pageNumber,
  totalPages,
  direction = 'next',
}) {
  const theme = getBookTheme(book.theme)
  const resolved = (page.mediaIds || []).map((id) => resolveMedia(id)).filter(Boolean)
  const animClass = direction === 'prev' ? 'animate-page-prev' : 'animate-page-next'

  const baseStyle = {
    backgroundColor: theme.pageBg,
    borderColor: theme.accentBorder,
  }

  const getCaption = (mediaId, fallback = '') =>
    page.captions?.[mediaId] !== undefined ? page.captions[mediaId] : fallback

  const renderFooter = () => (
    <div className="mt-auto flex items-center justify-between pt-5 text-[11px] font-semibold tracking-wide text-ink-soft/80">
      <span className="truncate max-w-[65%]">{book.title}</span>
      <span
        className="rounded-full px-2.5 py-0.5"
        style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
      >
        Page {pageNumber} of {totalPages}
      </span>
    </div>
  )

  const renderBody = () => {
    switch (page.layout) {
      case 'cover': {
        const hero = resolved[0]
        return (
          <div className="relative flex flex-1 flex-col items-center justify-center py-4 text-center sm:py-6">
            {/* Subtle corner flourish dots */}
            <span
              className="pointer-events-none absolute left-4 top-2 h-2.5 w-2.5 rounded-full opacity-55"
              style={{ backgroundColor: theme.dot }}
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute right-6 top-6 h-2 w-2 rounded-full opacity-45"
              style={{ backgroundColor: theme.dot }}
              aria-hidden="true"
            />

            <span
              className="mb-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em]"
              style={{ backgroundColor: theme.badgeBg, color: theme.accentText }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Memory Book
            </span>

            {/* Framed Polaroid-style Cover Photo */}
            {hero && (
              <div className="relative mb-6 w-full max-w-[340px] rounded-xl bg-white p-2.5 pb-4 shadow-[0_14px_34px_-10px_rgba(45,30,68,0.22)]">
                <span
                  className="absolute -top-2.5 left-1/2 h-4 w-16 -translate-x-1/2 -rotate-1 rounded-[2px] shadow-2xs"
                  style={{ backgroundColor: theme.tapeColor }}
                  aria-hidden="true"
                />
                <MediaFrame
                  item={hero}
                  caption={page.heading}
                  className="aspect-[16/10] w-full rounded-lg bg-cream-deep"
                />
              </div>
            )}

            <h2 className="max-w-lg font-display text-[32px] font-bold leading-tight text-ink sm:text-[42px]">
              {page.heading || book.title}
            </h2>

            {(page.subtitle || book.subtitle) && (
              <p
                className="mt-2 text-sm font-semibold tracking-wide"
                style={{ color: theme.accentText }}
              >
                {page.subtitle || book.subtitle}
              </p>
            )}

            {page.body && (
              <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
                {page.body}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-ink-soft">
              {page.dateStamp && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1 border border-sand/60">
                  <Calendar className="h-3.5 w-3.5" style={{ color: theme.accentText }} />
                  {formatFullDate(page.dateStamp)}
                </span>
              )}
              {page.locationStamp && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1 border border-sand/60">
                  <MapPin className="h-3.5 w-3.5" style={{ color: theme.accentText }} />
                  {page.locationStamp}
                </span>
              )}
            </div>
          </div>
        )
      }

      case 'polaroid-duo': {
        const left = resolved[0]
        const right = resolved[1]
        return (
          <div className="flex flex-1 flex-col">
            <div className="mb-5 text-center">
              <h2 className="font-display text-[28px] font-bold leading-snug text-ink sm:text-[32px]">
                {page.heading}
              </h2>
              {page.body && (
                <p className="mx-auto mt-1.5 max-w-lg text-sm leading-relaxed text-ink-muted">
                  {page.body}
                </p>
              )}
            </div>

            <div className="grid flex-1 grid-cols-1 items-center gap-6 py-2 sm:grid-cols-2">
              {[left, right].map((item, idx) => (
                <div
                  key={item?.id || `slot-${idx}`}
                  className={`relative mx-auto w-full max-w-[300px] rounded-lg bg-white p-2.5 pb-4 shadow-[0_12px_28px_-8px_rgba(45,30,68,0.18)] transition-transform duration-300 hover:rotate-0 ${
                    idx === 0 ? '-rotate-2' : 'rotate-2'
                  }`}
                >
                  <span
                    className={`absolute -top-2.5 left-1/2 h-4 w-14 -translate-x-1/2 rounded-[2px] shadow-2xs ${
                      idx === 0 ? 'rotate-2' : '-rotate-2'
                    }`}
                    style={{ backgroundColor: theme.tapeColor }}
                    aria-hidden="true"
                  />
                  <MediaFrame
                    item={item}
                    caption={item ? getCaption(item.id, item.name) : ''}
                    className="aspect-[4/3] w-full rounded-[4px] bg-cream-deep"
                  />
                  <p className="mt-2.5 min-h-[20px] text-center font-display text-[15px] font-bold text-ink-muted">
                    {item ? getCaption(item.id, item.name) : 'Add a photo in Edit mode'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )
      }

      case 'collage-trio': {
        const [main, topSide, bottomSide] = resolved
        return (
          <div className="flex flex-1 flex-col">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-[28px] font-bold leading-snug text-ink">
                {page.heading}
              </h2>
              {page.locationStamp && (
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
                >
                  <MapPin className="h-3 w-3" />
                  {page.locationStamp}
                </span>
              )}
            </div>

            <div className="grid flex-1 grid-cols-1 gap-3.5 sm:grid-cols-12">
              <div className="flex flex-col rounded-2xl bg-white p-2 shadow-[var(--shadow-soft)] sm:col-span-7">
                <MediaFrame
                  item={main}
                  caption={main ? getCaption(main.id, main.name) : ''}
                  className="aspect-[4/3] w-full flex-1 rounded-xl bg-cream-deep sm:aspect-auto sm:min-h-[240px]"
                />
                {main && (
                  <p className="px-1 pt-2 font-display text-[14px] font-bold text-ink-muted">
                    {getCaption(main.id, main.name)}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3.5 sm:col-span-5 sm:grid-cols-1">
                {[topSide, bottomSide].map((item, idx) => (
                  <div
                    key={item?.id || `side-${idx}`}
                    className="flex flex-col rounded-2xl bg-white p-2 shadow-[var(--shadow-soft)]"
                  >
                    <MediaFrame
                      item={item}
                      caption={item ? getCaption(item.id, item.name) : ''}
                      className="aspect-[16/10] w-full rounded-xl bg-cream-deep"
                    />
                    {item && (
                      <p className="truncate px-1 pt-1.5 font-display text-[13px] font-bold text-ink-muted">
                        {getCaption(item.id, item.name)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {page.body && (
              <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                {page.body}
              </p>
            )}
          </div>
        )
      }

      case 'split-journal': {
        const photo = resolved[0]
        return (
          <div className="grid flex-1 grid-cols-1 items-center gap-6 sm:grid-cols-12">
            <div className="sm:col-span-6">
              <div className="relative rounded-2xl bg-white p-2.5 pb-4 shadow-[0_12px_28px_-8px_rgba(45,30,68,0.16)]">
                <span
                  className="absolute -top-2.5 left-8 h-4 w-14 -rotate-3 rounded-[2px]"
                  style={{ backgroundColor: theme.tapeColor }}
                  aria-hidden="true"
                />
                <MediaFrame
                  item={photo}
                  caption={photo ? getCaption(photo.id, photo.name) : ''}
                  className="aspect-[4/3] w-full rounded-xl bg-cream-deep"
                />
                {photo && (
                  <p className="mt-2.5 text-center font-display text-[14px] font-bold text-ink-muted">
                    {getCaption(photo.id, photo.name)}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:col-span-6">
              <span
                className="mb-2 inline-block w-fit rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider"
                style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
              >
                Journal entry
              </span>
              <h2 className="font-display text-[28px] font-bold leading-snug text-ink">
                {page.heading}
              </h2>
              <div className="journal-lines mt-3 min-h-[160px] whitespace-pre-wrap text-[14.5px] text-ink/90">
                {page.body}
              </div>
            </div>
          </div>
        )
      }

      case 'notes': {
        return (
          <div className="flex flex-1 flex-col">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <span
                  className="inline-block rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider"
                  style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
                >
                  Personal notes
                </span>
                <h2 className="mt-2 font-display text-[30px] font-bold leading-tight text-ink">
                  {page.heading}
                </h2>
              </div>
              <Heart
                className="h-7 w-7 shrink-0 opacity-45"
                style={{ color: theme.accentText }}
                fill={theme.accentBg}
              />
            </div>

            <div
              className="journal-lines flex-1 rounded-3xl border bg-white/75 p-5 sm:p-6 whitespace-pre-wrap text-[15px] text-ink/90 shadow-inner"
              style={{ borderColor: theme.accentBorder }}
            >
              {page.body || 'Add your personal reflections or favorite quotes here...'}
            </div>
          </div>
        )
      }

      case 'closing': {
        const keepsake = resolved[0]
        return (
          <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
            {keepsake && (
              <div className="mb-5 w-40 rounded-lg bg-white p-2 pb-3 shadow-md rotate-2">
                <MediaFrame
                  item={keepsake}
                  caption={page.heading}
                  className="aspect-[4/3] w-full rounded-[4px] bg-cream-deep"
                />
              </div>
            )}
            <Heart
              className="mb-3 h-7 w-7"
              style={{ color: theme.accentText }}
              fill={theme.accentBg}
            />
            <h2 className="font-display text-[34px] font-bold leading-tight text-ink">
              {page.heading}
            </h2>
            {page.subtitle && (
              <p
                className="mt-1.5 text-sm font-semibold"
                style={{ color: theme.accentText }}
              >
                {page.subtitle}
              </p>
            )}
            <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
              {page.body}
            </p>
            <div className="mt-5 flex items-center gap-2 text-xs font-medium text-ink-soft">
              {page.dateStamp && <span>{formatFullDate(page.dateStamp)}</span>}
              {page.dateStamp && page.locationStamp && <span>·</span>}
              {page.locationStamp && <span>{page.locationStamp}</span>}
            </div>
          </div>
        )
      }

      case 'hero-story':
      default: {
        const hero = resolved[0]
        return (
          <div className="flex flex-1 flex-col">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-[28px] font-bold leading-snug text-ink sm:text-[32px]">
                {page.heading}
              </h2>
              {page.dateStamp && (
                <span className="text-xs font-medium text-ink-soft">
                  {formatFullDate(page.dateStamp)}
                </span>
              )}
            </div>

            <div className="rounded-3xl bg-white p-2.5 pb-3.5 shadow-[0_12px_28px_-10px_rgba(45,30,68,0.16)]">
              <MediaFrame
                item={hero}
                caption={hero ? getCaption(hero.id, hero.name) : ''}
                className="aspect-[16/9] w-full rounded-2xl bg-cream-deep"
              />
              {hero && (
                <p className="mt-2.5 px-2 text-center font-display text-[15px] font-bold text-ink-muted">
                  {getCaption(hero.id, hero.name)}
                </p>
              )}
            </div>

            {page.body && (
              <p className="mt-4 max-w-2xl text-[14.5px] leading-relaxed text-ink-muted">
                {page.body}
              </p>
            )}
          </div>
        )
      }
    }
  }

  return (
    <div
      key={`${page.id}-${page.layout}`}
      className={`relative flex min-h-[470px] w-full flex-col overflow-hidden rounded-[26px] border p-6 shadow-[0_20px_48px_-18px_rgba(42,26,64,0.22)] sm:min-h-[510px] sm:p-8 ${animClass}`}
      style={baseStyle}
    >
      {/* Subtle left book-spine shading */}
      <div className="book-spine-shadow pointer-events-none absolute inset-y-0 left-0 w-10" aria-hidden="true" />
      <div className="relative z-10 flex flex-1 flex-col">
        {renderBody()}
        {renderFooter()}
      </div>
    </div>
  )
}
