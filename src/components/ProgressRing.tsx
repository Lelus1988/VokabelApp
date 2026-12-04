export function ProgressRing({
  percent,
  size = 108,
  stroke = 9,
}: {
  percent: number
  size?: number
  stroke?: number
}) {
  const value = Math.min(100, Math.max(0, percent))
  const radius = (size - stroke) / 2 - 7
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (value / 100) * circumference

  return (
    <div
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${value} Prozent gelernt`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={size / 2 - 3}
          fill="none"
          stroke="var(--surface-3)"
          strokeWidth="2"
          opacity="0.65"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius + 7}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
          opacity="0.16"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--surface-3)"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <span className="text-[22px] font-black leading-none tracking-tight text-ink">
          {value}
          <span className="ml-0.5 text-[12px] font-extrabold text-muted">%</span>
        </span>
      </div>
    </div>
  )
}
