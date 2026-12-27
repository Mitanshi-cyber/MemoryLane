import { Users, Mountain, GraduationCap, Heart, FolderHeart } from 'lucide-react'
import { getMediaCrossOrigin } from '../../services/api'

const ICON_MAP = {
  users: Users,
  mountain: Mountain,
  graduation: GraduationCap,
  heart: Heart,
}

export default function CollectionCard({ collection, count, onClick }) {
  const Icon = ICON_MAP[collection.icon] || FolderHeart

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col overflow-hidden rounded-[22px] border border-sand/55 bg-white text-left shadow-[var(--shadow-card)] transition-all duration-250 hover:-translate-y-1 hover:border-violet-brand/25 hover:shadow-[var(--shadow-card-hover)]"
    >
      <div className="aspect-square w-full overflow-hidden bg-cream-deep">
        <img
          src={collection.coverImage}
          crossOrigin={getMediaCrossOrigin(collection.coverImage)}
          alt={collection.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="space-y-0.5 px-2.5 py-2.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: collection.tintBg, color: collection.dotColor }}
          >
            <Icon className="h-3.5 w-3.5" strokeWidth={2.2} />
          </span>
          <p className="truncate text-[12.5px] font-bold leading-tight text-ink transition-colors group-hover:text-violet-brand">
            {collection.name}
          </p>
        </div>
        <p className="pl-[30px] whitespace-nowrap text-[11px] font-medium text-ink-soft">
          {count} {count === 1 ? 'memory' : 'memories'}
        </p>
      </div>
    </button>
  )
}
