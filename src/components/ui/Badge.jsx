import {
  Compass,
  Gift,
  Heart,
  Sparkles,
  Star,
  CalendarHeart,
} from 'lucide-react'

const BADGE_STYLES = {
  Trip: {
    bg: 'bg-[#e3f1f6]/95 text-[#226273] border-[#c8e4ed]',
    Icon: Compass,
  },
  Event: {
    bg: 'bg-[#fceae4]/95 text-[#9a4b32] border-[#f4d4c8]',
    Icon: Star,
  },
  Celebration: {
    bg: 'bg-[#faeccd]/95 text-[#8a5d17] border-[#f0d8a3]',
    Icon: Gift,
  },
  Milestone: {
    bg: 'bg-[#ede6fc]/95 text-[#5b31b8] border-[#dcd0f7]',
    Icon: Sparkles,
  },
  Everyday: {
    bg: 'bg-[#e5f3e8]/95 text-[#2d6d3b] border-[#cbe6d0]',
    Icon: Heart,
  },
  Memory: {
    bg: 'bg-white/95 text-ink-muted border-sand',
    Icon: CalendarHeart,
  },
}

export default function Badge({
  category = 'Memory',
  label,
  className = '',
  showIcon = true,
}) {
  const style = BADGE_STYLES[category] || BADGE_STYLES.Memory
  const Icon = style.Icon

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold backdrop-blur-sm shadow-xs ${style.bg} ${className}`}
    >
      {showIcon && <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />}
      <span>{label || category}</span>
    </span>
  )
}
