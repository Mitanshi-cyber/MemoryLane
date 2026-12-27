export function FieldLabel({ htmlFor, children, required, hint }) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <label
        htmlFor={htmlFor}
        className="text-sm font-semibold text-ink"
      >
        {children}
        {required && <span className="ml-0.5 text-violet-brand">*</span>}
      </label>
      {hint && <span className="text-xs text-ink-soft">{hint}</span>}
    </div>
  )
}

export function Input({ className = '', ...props }) {
  return (
    <input
      className={`h-11 w-full rounded-2xl border border-sand/90 bg-white px-4 text-sm text-ink placeholder:text-ink-soft transition-colors focus:border-violet-brand/55 focus:bg-white ${className}`}
      {...props}
    />
  )
}

export function Textarea({ className = '', rows = 4, ...props }) {
  return (
    <textarea
      rows={rows}
      className={`w-full rounded-2xl border border-sand/90 bg-white px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-ink-soft transition-colors focus:border-violet-brand/55 resize-none ${className}`}
      {...props}
    />
  )
}

export function Select({ className = '', children, ...props }) {
  return (
    <select
      className={`w-full rounded-2xl border border-sand/90 bg-white px-3.5 py-2.5 text-sm leading-normal text-ink transition-colors focus:border-violet-brand/55 ${className}`}
      {...props}
    >
      {children}
    </select>
  )
}
