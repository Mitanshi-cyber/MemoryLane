export default function StatPill({
  icon: Icon,
  value,
  label,
  bgClass,
  iconBgClass,
  iconColorClass,
  onClick,
}) {
  const Component = onClick ? 'button' : 'div'

  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`inline-flex items-center gap-3 rounded-2xl border border-black/[0.04] px-4 py-2.5 text-left transition-all duration-200 ${bgClass} ${
        onClick ? 'hover:-translate-y-0.5 hover:shadow-sm' : ''
      }`}
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconBgClass} ${iconColorClass}`}
      >
        <Icon className="h-[19px] w-[19px]" strokeWidth={2.1} />
      </span>
      <span className="flex items-baseline gap-1.5 pr-1">
        <span className="text-[20px] font-extrabold leading-none tracking-tight text-ink">
          {value}
        </span>
        <span className="text-[13.5px] font-medium text-ink-muted whitespace-nowrap">
          {label}
        </span>
      </span>
    </Component>
  )
}
