import { RotateCcw, Sparkles, Target, XCircle } from 'lucide-react'
import { Button } from '../ui'

export function SessionSummary({
  correct,
  wrong,
  onRestart,
  onExit,
  restartLabel = 'Neue Runde',
}: {
  correct: number
  wrong: number
  onRestart: () => void
  onExit: () => void
  restartLabel?: string
}) {
  const total = correct + wrong
  const percent = total ? Math.round((correct / total) * 100) : 0

  return (
    <div className="animate-pop card overflow-hidden">
      <div className="border-b border-line bg-linear-to-br from-accent-soft via-surface to-accent-soft px-6 py-10 text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-linear-to-br from-accent to-accent-strong text-on-accent shadow-lg shadow-accent/25">
          <Sparkles className="size-7" />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold tracking-tight">Runde geschafft!</h2>
        <p className="mt-1 text-sm text-muted">
          {percent >= 80
            ? 'Starke Leistung – diese Vokabeln sitzen schon gut.'
            : percent >= 50
              ? 'Guter Fortschritt. Wiederhole die schwierigen Wörter noch einmal.'
              : 'Dranbleiben zahlt sich aus – die nächste Runde wird leichter.'}
        </p>
      </div>

      <div className="grid grid-cols-3 divide-x divide-line border-b border-line">
        <div className="px-3 py-5 text-center">
          <Target className="mx-auto mb-1.5 size-4 text-accent" />
          <p className="text-xl font-extrabold">{percent}%</p>
          <p className="text-[11px] font-medium text-muted">Trefferquote</p>
        </div>
        <div className="px-3 py-5 text-center">
          <p className="text-xl font-extrabold text-ok-ink">{correct}</p>
          <p className="text-[11px] font-medium text-muted">richtig</p>
        </div>
        <div className="px-3 py-5 text-center">
          <p className="text-xl font-extrabold text-danger-ink">{wrong}</p>
          <p className="text-[11px] font-medium text-muted">noch üben</p>
        </div>
      </div>

      <div className="flex flex-col gap-2 p-5 sm:flex-row">
        <Button variant="primary" className="flex-1" onClick={onRestart}>
          <RotateCcw className="size-4" />
          {restartLabel}
        </Button>
        <Button variant="secondary" className="flex-1" onClick={onExit}>
          <XCircle className="size-4" />
          Zur Auswahl
        </Button>
      </div>
    </div>
  )
}
