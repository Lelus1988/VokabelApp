import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CornerDownLeft,
  Layers,
  Lightbulb,
  RotateCcw,
  X,
} from 'lucide-react'
import { useStore } from '../../store'
import { answerOf, promptOf } from '../../lib/session'
import { checkAnswer } from '../../lib/answer'
import { getLanguage } from '../../lib/languages'
import type { Difficulty } from '../../lib/difficulty'
import type { SessionCard } from '../../types'
import { Button, ProgressBar } from '../ui'
import { SessionSummary } from './SessionSummary'

type AnswerState = 'idle' | 'correct' | 'wrong'

export function Quiz({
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
  const [input, setInput] = useState('')
  const [result, setResult] = useState<AnswerState>('idle')
  const [hintShown, setHintShown] = useState(false)
  const [score, setScore] = useState({ correct: 0, wrong: 0 })
  const [mistakes, setMistakes] = useState<SessionCard[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

  const current = queue[index]
  const uniqueTotal = useMemo(() => new Set(cards.map((card) => card.word.id)).size, [cards])

  useEffect(() => {
    if (current) inputRef.current?.focus()
  }, [current])

  const grade = (correct: boolean) => {
    if (!current) return
    setResult(correct ? 'correct' : 'wrong')
    setScore((value) => ({
      correct: value.correct + (correct ? 1 : 0),
      wrong: value.wrong + (correct ? 0 : 1),
    }))
    answerWord(current.word.id, correct)
    if (!correct) {
      setMistakes((value) => [...value, current])
      if (difficulty.requeueMistakes) setQueue((value) => [...value, current])
    }
  }

  const submit = () => {
    if (!current) return
    if (result === 'idle') grade(checkAnswer(input, answerOf(current), difficulty.allowTypos))
    else next()
  }

  const next = () => {
    setInput('')
    setResult('idle')
    setHintShown(false)
    setIndex((value) => value + 1)
  }

  const restart = (subset?: SessionCard[]) => {
    setQueue(subset?.length ? subset : cards)
    setIndex(0)
    setInput('')
    setResult('idle')
    setHintShown(false)
    setScore({ correct: 0, wrong: 0 })
    setMistakes([])
  }

  if (!current) {
    return (
      <SessionSummary
        correct={score.correct}
        wrong={score.wrong}
        onRestart={() => restart(mistakes)}
        restartLabel={mistakes.length ? `Fehler wiederholen (${mistakes.length})` : 'Neue Runde'}
        onExit={onExit}
      />
    )
  }

  const expected = answerOf(current)
  const hint = current.word.note
    ? current.word.note
    : `Beginnt mit „${expected.trim().charAt(0).toUpperCase()}“ und hat ${expected.trim().length} Zeichen.`

  return (
    <div>
      <div className="mb-4">
        <div className="mb-1.5 flex items-center justify-between text-[12px] font-semibold text-muted">
          <span>
            Karte {index + 1} von {queue.length}
          </span>
          <span>
            {score.correct} richtig · {score.wrong} falsch
          </span>
        </div>
        <ProgressBar value={(index / queue.length) * 100} />
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1 text-[12px] font-semibold text-muted">
            <Layers className="size-3" />
            {current.listName}
          </span>
          <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[12px] font-semibold text-accent">
            {getLanguage(current.promptLang).flag} {getLanguage(current.promptLang).name} →{' '}
            {getLanguage(current.answerLang).flag} {getLanguage(current.answerLang).name}
          </span>
          <span className="ml-auto text-[12px] font-medium text-subtle">
            {uniqueTotal} Vokabeln · {difficulty.label}
          </span>
        </div>

        <div className="px-5 py-8 text-center sm:px-8 sm:py-10">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-subtle">Übersetze</p>
          <p className="mx-auto mt-2 max-w-xl text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
            {promptOf(current)}
          </p>

          {(difficulty.autoHint || (difficulty.offerHint && hintShown)) && (
            <div className="mx-auto mt-4 flex max-w-lg items-start gap-2 rounded-xl bg-accent-soft px-3 py-2 text-left text-[12px] leading-relaxed text-accent">
              <Lightbulb className="mt-0.5 size-3.5 shrink-0" />
              {hint}
            </div>
          )}

          {!difficulty.autoHint && difficulty.offerHint && !hintShown && result === 'idle' && (
            <button
              onClick={() => setHintShown(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-semibold text-muted transition hover:bg-surface-2 hover:text-ink"
            >
              <Lightbulb className="size-3.5" />
              Tipp anzeigen
            </button>
          )}

          <form
            className="mx-auto mt-7 flex max-w-lg flex-col gap-2 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault()
              submit()
            }}
          >
            <input
              ref={inputRef}
              className={`field h-12 flex-1 text-center text-base font-semibold sm:text-left ${
                result === 'correct'
                  ? 'border-ok/40 bg-ok-soft text-ok-ink'
                  : result === 'wrong'
                    ? 'border-danger/40 bg-danger-soft text-danger-ink'
                    : ''
              }`}
              placeholder={`Antwort auf ${getLanguage(current.answerLang).name} …`}
              value={input}
              readOnly={result !== 'idle'}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              onChange={(event) => setInput(event.target.value)}
            />
            {result === 'idle' ? (
              <Button type="submit" variant="primary" size="lg" disabled={!input.trim()}>
                Prüfen
                <CornerDownLeft className="size-4" />
              </Button>
            ) : (
              <Button type="submit" variant="primary" size="lg">
                Weiter
                <ArrowRight className="size-4" />
              </Button>
            )}
          </form>

          {result !== 'idle' && (
            <div
              className={`animate-fade-up mx-auto mt-4 max-w-lg rounded-xl border px-4 py-3 text-left ${
                result === 'correct'
                  ? 'border-ok/30 bg-ok-soft text-ok-ink'
                  : 'border-danger/30 bg-danger-soft text-danger-ink'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {result === 'correct' ? (
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
                ) : (
                  <X className="mt-0.5 size-5 shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-bold">{result === 'correct' ? 'Richtig!' : 'Noch nicht ganz'}</p>
                  <p className="mt-0.5 text-sm">
                    Lösung: <strong className="font-bold">{expected}</strong>
                  </p>
                  {result === 'wrong' && input.trim() && (
                    <p className="mt-1 text-xs opacity-80">Deine Antwort: „{input.trim()}“</p>
                  )}
                  {result === 'wrong' && current.word.note && (
                    <p className="mt-1 text-xs opacity-80">{current.word.note}</p>
                  )}
                  {result === 'wrong' && difficulty.requeueMistakes && (
                    <p className="mt-1 text-[12px] opacity-80">Diese Karte kommt später noch einmal.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {result === 'idle' && (
            <p className="mt-4 text-[12px] text-subtle">
              {difficulty.allowTypos
                ? 'Kleine Tippfehler werden toleriert · Enter zum Prüfen'
                : 'Exakte Schreibweise · Enter zum Prüfen'}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between px-1">
        <button
          onClick={() => restart()}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-subtle transition hover:text-ink"
        >
          <RotateCcw className="size-3.5" />
          Runde neu starten
        </button>
        <button
          disabled={result !== 'idle'}
          onClick={() => grade(false)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-subtle transition hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Check className="size-3.5" />
          Weiß ich nicht
        </button>
      </div>
    </div>
  )
}
