import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Layers, RotateCcw, Sparkles, Volume2 } from 'lucide-react'
import { useStore } from '../../store'
import { answerOf, promptOf } from '../../lib/session'
import { getLanguage } from '../../lib/languages'
import { speak, speechSupported } from '../../lib/speech'
import type { Difficulty } from '../../lib/difficulty'
import type { SessionCard } from '../../types'
import { Button, ProgressBar } from '../ui'
import { SessionSummary } from './SessionSummary'

export function Flashcards({
  cards,
  difficulty,
  onExit,
}: {
  cards: SessionCard[]
  difficulty: Difficulty
  onExit: () => void
}) {
  const { answerWord } = useStore()
  const [queue, setQueue] = useState(cards)
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [mastered, setMastered] = useState<string[]>([])
  const [score, setScore] = useState({ correct: 0, wrong: 0 })

  const current = queue[index]
  const uniqueTotal = useMemo(() => new Set(cards.map((card) => card.word.id)).size, [cards])

  const restart = () => {
    setQueue(cards)
    setIndex(0)
    setFlipped(false)
    setMastered([])
    setScore({ correct: 0, wrong: 0 })
  }

  const answer = useCallback(
    (known: boolean) => {
      if (!current) return
      answerWord(current.word.id, known)
      setScore((value) => ({
        correct: value.correct + (known ? 1 : 0),
        wrong: value.wrong + (known ? 0 : 1),
      }))
      if (known) {
        setMastered((value) => (value.includes(current.word.id) ? value : [...value, current.word.id]))
      } else {
        setQueue((value) => [...value, current])
      }
      setFlipped(false)
      setIndex((value) => value + 1)
    },
    [answerWord, current],
  )

  useEffect(() => {
    if (!current) return
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return
      // Real controls keep their own Enter/Space behaviour – only the flip card
      // itself is handled here, so "Gewusst" works with a focused button.
      const control = target?.closest('button, a, [role="button"]')
      if (control && !control.classList.contains('flip-inner')) return
      if (event.code === 'Space' || event.key === 'Enter') {
        event.preventDefault()
        if (!flipped) setFlipped(true)
        return
      }
      if (!flipped) return
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        answer(true)
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        answer(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [answer, flipped, current])

  if (!current) {
    return <SessionSummary correct={score.correct} wrong={score.wrong} onRestart={restart} onExit={onExit} />
  }

  const progress = uniqueTotal ? (mastered.length / uniqueTotal) * 100 : 0
  const showHint = difficulty.autoHint && Boolean(current.word.note)

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <div className="flex-1">
          <div className="mb-1.5 flex items-center justify-between text-[12px] font-semibold text-muted">
            <span>
              {mastered.length} von {uniqueTotal} sicher
            </span>
            <span>{Math.round(progress)}%</span>
          </div>
          <ProgressBar value={progress} />
        </div>
        {speechSupported() && (
          <button
            onClick={() =>
              speak(
                flipped ? answerOf(current) : promptOf(current),
                flipped ? current.answerLang : current.promptLang,
              )
            }
            aria-label={flipped ? 'Antwort vorlesen' : 'Wort vorlesen'}
            className="grid size-9 place-items-center rounded-lg text-info-ink transition hover:bg-info-soft"
          >
            <Volume2 className="size-4" />
          </button>
        )}
        <button
          onClick={restart}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-muted transition hover:bg-surface-2 hover:text-ink"
        >
          <RotateCcw className="size-3.5" />
          Neu mischen
        </button>
      </div>

      <div className="flip-scene" key={`${index}-${current.word.id}`}>
        <button
          type="button"
          onClick={() => setFlipped((value) => !value)}
          aria-label={flipped ? 'Antwort ausblenden' : 'Antwort anzeigen'}
          className={`flip-inner relative block min-h-[320px] w-full text-left sm:min-h-[380px] ${
            flipped ? 'is-flipped' : ''
          }`}
        >
          <div
            aria-hidden={flipped}
            className="flip-face card absolute inset-0 flex flex-col justify-between overflow-hidden p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1 text-[12px] font-semibold text-muted">
                <Layers className="size-3" />
                {current.listName}
              </span>
              <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[12px] font-semibold text-accent">
                {getLanguage(current.promptLang).flag} {getLanguage(current.promptLang).name}
              </span>
            </div>

            <div className="py-6 text-center">
              <p className="text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
                {promptOf(current)}
              </p>
              {showHint && (
                <p className="mx-auto mt-4 flex max-w-md items-start justify-center gap-1.5 text-left text-sm text-muted">
                  <Sparkles className="mt-0.5 size-3.5 shrink-0 text-accent" />
                  {current.word.note}
                </p>
              )}
            </div>

            <div className="flex items-center justify-center gap-2 text-xs font-medium text-subtle">
              <Sparkles className="size-3.5" />
              Antippen oder Leertaste zum Umdrehen
            </div>
            <span className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-linear-to-r from-accent via-accent-strong to-accent" />
          </div>

          <div
            aria-hidden={!flipped}
            className="flip-face flip-face-back card absolute inset-0 flex flex-col justify-between overflow-hidden bg-linear-to-br from-surface to-accent-soft p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1 text-[12px] font-semibold text-muted">
                <Layers className="size-3" />
                {current.listName}
              </span>
              <span className="rounded-full bg-ok-soft px-2.5 py-1 text-[12px] font-semibold text-ok-ink">
                {getLanguage(current.answerLang).flag} {getLanguage(current.answerLang).name}
              </span>
            </div>

            <div className="py-6 text-center">
              <p className="text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
                {answerOf(current)}
              </p>
              <p className="mt-4 text-sm text-subtle">
                {promptOf(current)}
                {current.word.note ? ` · ${current.word.note}` : ''}
              </p>
            </div>

            <div className="text-center text-xs font-medium text-subtle">
              Wie gut wusstest du die Antwort?
            </div>
          </div>
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button variant="secondary" size="lg" onClick={() => answer(false)}>
          <ArrowLeft className="size-4" />
          Nochmal üben
        </Button>
        <Button variant="success" size="lg" onClick={() => answer(true)}>
          <Check className="size-4" />
          Gewusst
        </Button>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl bg-surface/60 px-3 py-2 text-[12px] text-subtle">
        <span>
          Karte {Math.min(index + 1, queue.length)} von {queue.length}
        </span>
        <span className="hidden items-center gap-2 sm:flex">
          <kbd className="rounded border border-line bg-surface px-1.5 py-0.5 font-sans">←</kbd> nochmal
          <kbd className="rounded border border-line bg-surface px-1.5 py-0.5 font-sans">→</kbd> gewusst
        </span>
        <span className="inline-flex items-center gap-1">
          {score.correct} richtig
          <ArrowRight className="size-3" />
        </span>
      </div>
    </div>
  )
}
