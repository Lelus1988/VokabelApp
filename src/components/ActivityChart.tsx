import type { StudyStats } from '../types'
import { lastSevenDays } from '../lib/stats'

export function ActivityChart({ stats }: { stats: StudyStats }) {
  const days = lastSevenDays(stats)
  const max = Math.max(1, ...days.map((day) => day.answered))
  const width = 300
  const height = 96
  const paddingX = 6
  const paddingY = 10
  const step = (width - paddingX * 2) / (days.length - 1)
  const points = days.map((day, index) => ({
    x: paddingX + index * step,
    y: height - paddingY - (day.answered / max) * (height - paddingY * 2),
  }))
  const line = points.map((point) => `${point.x},${point.y}`).join(' ')
  const area = `${paddingX},${height} ${line} ${points[points.length - 1].x},${height}`
  const total = days.reduce((sum, day) => sum + day.answered, 0)

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className="text-[12px] font-bold uppercase tracking-[0.1em] text-subtle">
          Antworten
        </span>
        <span className="text-[12px] font-bold text-muted">Letzte 7 Tage</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[92px] w-full overflow-visible"
        role="img"
        aria-label={`${total} Antworten in den letzten sieben Tagen`}
      >
        <defs>
          <linearGradient id="activity-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0.25, 0.55, 0.85].map((position) => (
          <line
            key={position}
            x1={paddingX}
            x2={width - paddingX}
            y1={height * position}
            y2={height * position}
            stroke="var(--line)"
            strokeWidth="1"
          />
        ))}
        <polygon points={area} fill="url(#activity-fill)" />
        <polyline
          points={line}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.map((point, index) => (
          <circle
            key={days[index].key}
            cx={point.x}
            cy={point.y}
            r={index === points.length - 1 ? 4 : 3}
            fill="var(--surface)"
            stroke="var(--accent)"
            strokeWidth="2"
          />
        ))}
      </svg>
      <div className="grid grid-cols-7 px-0.5">
        {days.map((day, index) => (
          <span
            key={day.key}
            className={`text-center text-[12px] font-bold ${
              index === days.length - 1 ? 'text-accent' : 'text-subtle'
            }`}
          >
            {day.label}
          </span>
        ))}
      </div>
    </div>
  )
}
