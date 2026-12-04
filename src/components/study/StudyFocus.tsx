import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { BellOff, Timer, X } from 'lucide-react'
import { detectDevice } from '../../lib/device'
import { DndTip } from './DndTip'

export function StudyFocus({ children, onExit }: { children: ReactNode; onExit: () => void }) {
  const device = useMemo(() => detectDevice(), [])
  const [showTip, setShowTip] = useState(true)
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0')
  const rest = String(seconds % 60).padStart(2, '0')

  return createPortal(
    <div className="fixed inset-0 z-40 overflow-y-auto bg-canvas">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
        <div className="absolute left-1/2 top-0 size-[560px] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" />
        <div className="absolute -bottom-24 right-0 size-[380px] rounded-full bg-accent-strong/10 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-2xl px-4 py-5 sm:px-6 sm:py-8">
        <header className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-accent-soft text-accent">
              <BellOff className="size-4" />
            </span>
            <div>
              <p className="text-[13px] font-bold text-ink">Fokus-Modus</p>
              <p className="text-[11px] text-muted">Ablenkungen aus, Konzentration an</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 text-[11px] font-semibold text-muted ring-1 ring-line">
              <Timer className="size-3" />
              {minutes}:{rest}
            </span>
            <button
              onClick={onExit}
              aria-label="Fokus-Modus beenden"
              title="Fokus-Modus beenden"
              className="grid size-8 place-items-center rounded-lg text-muted transition hover:bg-surface-2 hover:text-ink"
            >
              <X className="size-4" />
            </button>
          </div>
        </header>

        {showTip && (
          <div className="mb-4">
            <DndTip device={device} compact />
            <button
              onClick={() => setShowTip(false)}
              className="mt-2 text-[11px] font-semibold text-subtle transition hover:text-ink"
            >
              Hinweis ausblenden
            </button>
          </div>
        )}

        {children}
      </div>
    </div>,
    document.body,
  )
}
