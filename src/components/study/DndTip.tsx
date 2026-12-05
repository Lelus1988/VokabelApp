import { BellOff, Smartphone, Monitor } from 'lucide-react'
import type { DeviceInfo } from '../../lib/device'
import { Badge } from '../ui'

export function DndTip({ device, compact = false }: { device: DeviceInfo; compact?: boolean }) {
  return (
    <div className={`rounded-xl border border-line bg-surface-2 ${compact ? 'p-3.5' : 'p-4'}`}>
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
          {device.kind === 'pc' ? <Monitor className="size-4" /> : <Smartphone className="size-4" />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[13px] font-bold text-ink">Nicht stören aktivieren</p>
            <Badge tone="indigo">
              <BellOff className="size-3" />
              {device.label}
            </Badge>
          </div>
          <ol className="mt-2 space-y-1.5">
            {device.dndSteps.map((step, index) => (
              <li key={step} className="flex gap-2 text-[12px] leading-relaxed text-muted">
                <span className="grid size-4 shrink-0 place-items-center rounded-full bg-surface text-[12px] font-bold text-muted">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          {!compact && (
            <p className="mt-2 text-[12px] leading-relaxed text-subtle">
              Eine Web-App kann den Systemmodus nicht selbst umschalten – der kurze Griff lohnt sich aber.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
