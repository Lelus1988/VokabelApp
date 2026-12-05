import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, CheckCircle2, ListChecks, Volume2, X } from 'lucide-react'
import { useStore } from '../../store'
import { answerOf, promptOf } from '../../lib/session'
import { getLanguage } from '../../lib/languages'
import { speak, speechSupported } from '../../lib/speech'
import { shuffle } from '../../lib/id'
import type { Difficulty } from '../../lib/difficulty'
import type { SessionCard } from '../../types'
import { Button } from '../ui'
import { SessionSummary } from './SessionSummary'

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase()
}

function buildOptions(cards: SessionCard[], index: number): string[] {
  const current = cards[index]
  if (!current) return []
  const correct = answerOf(current)
  const used = new Set([normalize(correct)])
  const distractors: string[] = []
  for (const answer of shuffle(cards.map(answerOf))) {
    const key = normalize(answer)
    if (!answer.trim() || used.has(key)) continue
    used.add(key)
    distractors.push(answer)
    if (distractors.length === 4) break
  }
  return shuffle([correct, ...distractors])
}

export function ChoiceRound({
  cards,
  difficulty,
  onExit,
}: {
  cards: SessionCard[]
  difficulty: Difficulty
  onExit: () => void
}) {
  const { answerWord } = useStore()
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState({ correct: 0, wrong: 0 })
  const [startedAt, setStartedAt] = useState(() => Date.now())
  const [now, setNow] = useState(() => Date.now())

  const current = cards[index]
  const options = useMemo(() => buildOptions(cards, index), [cards, index])
  const correctAnswer = current ? answerOf(current) : ''
  const isCorrect = selected !== null && normalize(selected) === normalize(correctAnswer)
  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000))

  useEffect(() => {
    if (!current) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [current])

  const choose = (option: string) => {
    if (!current || selected !== null) return
    const correct = normalize(option) === normalize(answerOf(current))
    setSelected(option)
    setScore((value) => ({
      correct: value.correct + (correct ? 1 : 0),
      wrong: value.wrong + (correct ? 0 : 1),
    }))
    answerWord(current.word.id, correct)
  }

  const next = () => {
    if (selected === null) return
    setSelected(null)
    setIndex((value) => value + 1)
  }

  const restart = () => {
    setIndex(0)
    setSelected(null)
    setScore({ correct: 0, wrong: 0 })
    setStartedAt(Date.now())
    setNow(Date.now())
  }

  useEffect(() => {
    if (!current) return
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      // Buttons, links and fields keep their native Enter/Space handling.
      if (target?.closest('button, a, [role="button"], input, textarea, select')) return
      if (selected !== null && event.key === 'Enter') {
        event.preventDefault()
        next()
        return
      }
      if (selected === null) {
        const number = Number(event.key)
        if (Number.isInteger(number) && number >= 1 && number <= options.length) {
          event.preventDefault()
          choose(options[number - 1])
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!current) {
    return (
      <SessionSummary
        correct={score.correct}
        wrong={score.wrong}
        onRestart={restart}
        onExit={onExit}
      />
    )
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <button
          onClick={onExit}
          aria-label="Runde beenden"
          className="grid size-9 shrink-0 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-ink"
        >
          <X className="size-5" />
        </button>
        <div className="flex flex-1 gap-1" aria-label={`Frage ${index + 1} von ${cards.length}`}>
          {cards.map((card, cardIndex) => (
            <span
              key={`${card.word.id}-${cardIndex}`}
              className={`h-1.5 flex-1 rounded-full transition ${
                cardIndex < index
                  ? 'bg-ok'
                  : cardIndex === index
                    ? 'bg-accent'
                    : 'bg-surface-3'
              }`}
            />
          ))}
        </div>
        <div className="w-9 shrink-0 text-right">
          <p className="text-[12px] font-bold tabular-nums text-muted">{seconds}s</p>
          <p className="text-[12px] font-black text-ok-ink">{score.correct}</p>
        </div>
      </div>

      <div className="mt-7 space-y-3">
        <div className="relative rounded-[26px] bg-surface-2 px-5 py-8 text-center shadow-sm">
          <p className="text-xl" aria-hidden>
            {getLanguage(current.promptLang).flag}
          </p>
          <p className="mt-2 text-[30px] font-black leading-tight tracking-tight text-ink">
            {promptOf(current)}
          </p>
          {speechSupported() && (
            <button
              onClick={() => speak(promptOf(current), current.promptLang)}
              aria-label="Wort vorlesen"
              className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-surface/80 text-info-ink transition hover:bg-info-soft"
            >
              <Volume2 className="size-4" />
            </button>
          )}
          {difficulty.autoHint && current.word.note && (
            <p className="mt-3 text-xs font-semibold text-muted">{current.word.note}</p>
          )}
        </div>

        <div className="relative rounded-[26px] bg-surface-2/60 px-5 py-6 text-center">
          <p className="text-xl" aria-hidden>
            {getLanguage(current.answerLang).flag}
          </p>
          <div className="mt-2 flex min-h-[44px] items-center justify-center">
            {selected ? (
              <p className="text-[28px] font-black leading-tight tracking-tight text-ink">
                {correctAnswer}
              </p>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-[12px] font-bold text-subtle ring-1 ring-line">
                <ListChecks className="size-3.5" />
                Antwort wählen
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3" aria-label="Antwortmöglichkeiten">
        {options.map((option) => {
          const isAnswer = normalize(option) === normalize(correctAnswer)
          const isChosen = selected === option
          const showCorrect = selected !== null && isAnswer
          const showWrong = selected !== null && isChosen && !isAnswer
          return (
            <button
              key={option}
              onClick={() => choose(option)}
              disabled={selected !== null}
              className={`min-h-[52px] rounded-2xl px-3 py-2.5 text-center text-[15px] font-extrabold leading-tight shadow-sm transition disabled:cursor-default ${
                showCorrect
                  ? 'bg-ok text-on-accent'
                  : showWrong
                    ? 'bg-danger text-on-accent'
                    : selected !== null
                      ? 'bg-info-soft text-info-ink'
                      : 'bg-info text-on-info hover:bg-info/90 active:scale-[0.99]'
              }`}
            >
              {option}
            </button>
          )
        })}
      </div>

      {selected !== null && (
        <div className="animate-fade-up mt-4 flex items-center gap-3 rounded-2xl bg-surface p-3 ring-1 ring-line">
          <span
            className={`grid size-9 shrink-0 place-items-center rounded-full ${
              isCorrect ? 'bg-ok-soft text-ok-ink' : 'bg-danger-soft text-danger-ink'
            }`}
          >
            {isCorrect ? <CheckCircle2 className="size-5" /> : <X className="size-5" />}
          </span>
          <div className="min-w-0 flex-1">
            <p className={`text-sm font-extrabold ${isCorrect ? 'text-ok-ink' : 'text-danger-ink'}`}>
              {isCorrect ? 'Richtig!' : 'Fast – die Lösung steht oben.'}
            </p>
            <p className="text-[12px] text-muted">
              {isCorrect ? 'Weiter zur nächsten Karte.' : 'Diese Karte kommt in Box 1 zurück.'}
            </p>
          </div>
          <Button variant="primary" onClick={next}>
            {index + 1 >= cards.length ? 'Auswertung' : 'Weiter'}
            <ArrowRight className="size-4" />
          </Button>
        </div>
      )}

      {selected === null && (
        <p className="mt-4 text-center text-[12px] text-subtle">
          Tippe eine Antwort an · Tasten 1–{options.length} funktionieren auch
        </p>
      )}
    </div>
  )
}
