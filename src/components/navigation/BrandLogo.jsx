export default function BrandLogo({ compact = false }) {
  return (
    <div className="flex flex-col items-center select-none">
      {/* Soft pastel flower/pinwheel memory emblem */}
      <svg
        width={compact ? 36 : 46}
        height={compact ? 36 : 46}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="drop-shadow-xs"
      >
        <ellipse cx="32" cy="18" rx="8.5" ry="13" fill="#B59DF5" fillOpacity="0.88" />
        <ellipse
          cx="43"
          cy="22"
          rx="8.5"
          ry="13"
          transform="rotate(45 43 22)"
          fill="#8AC4F2"
          fillOpacity="0.88"
        />
        <ellipse
          cx="46"
          cy="32"
          rx="8.5"
          ry="13"
          transform="rotate(90 46 32)"
          fill="#8CD5B0"
          fillOpacity="0.88"
        />
        <ellipse
          cx="42"
          cy="42"
          rx="8.5"
          ry="13"
          transform="rotate(135 42 42)"
          fill="#F9D976"
          fillOpacity="0.92"
        />
        <ellipse cx="32" cy="46" rx="8.5" ry="13" fill="#F6AC82" fillOpacity="0.9" />
        <ellipse
          cx="22"
          cy="42"
          rx="8.5"
          ry="13"
          transform="rotate(45 22 42)"
          fill="#F294A8"
          fillOpacity="0.88"
        />
        <ellipse
          cx="18"
          cy="32"
          rx="8.5"
          ry="13"
          transform="rotate(90 18 32)"
          fill="#A98CF2"
          fillOpacity="0.86"
        />
        <ellipse
          cx="22"
          cy="22"
          rx="8.5"
          ry="13"
          transform="rotate(135 22 22)"
          fill="#D39DF0"
          fillOpacity="0.88"
        />
        <circle cx="32" cy="32" r="7" fill="#FFF9F0" />
        <circle cx="32" cy="32" r="4" fill="#F4C75C" fillOpacity="0.85" />
      </svg>

      {!compact && (
        <div className="relative mt-0.5 flex flex-col items-center">
          <span className="font-brand text-[31px] leading-none font-bold tracking-tight text-ink">
            MemoryLane
          </span>
          <svg
            width="104"
            height="8"
            viewBox="0 0 104 8"
            fill="none"
            className="-mt-0.5"
            aria-hidden="true"
          >
            <path
              d="M2 5.5C28 2 62 1.8 102 4.8"
              stroke="#F4C95D"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </div>
      )}
    </div>
  )
}
