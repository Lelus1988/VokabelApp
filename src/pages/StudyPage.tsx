import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  BellOff,
  BookOpenCheck,
  Check,
  GraduationCap,
  Keyboard,
  Layers,
  ListChecks,
  Plus,
  Settings2,
  Sparkles,
  Wand2,
} from 'lucide-react'
import { useStore } from '../store'
import { Badge, Button, PageHeader, ProgressBar, Switch } from '../components/ui'
import { Flashcards } from '../components/study/Flashcards'
import { Quiz } from '../components/study/Quiz'
import { ChoiceRound } from '../components/study/ChoiceRound'
import { WordSheet } from '../components/study/WordSheet'
import { DndTip } from '../components/study/DndTip'
import { StudyFocus } from '../components/study/StudyFocus'
import { buildSession, countSession, listMastery } from '../lib/session'
import { getDifficulty, profileSummary } from '../lib/difficulty'
import { detectDevice } from '../lib/device'
import { getLanguage } from '../lib/languages'
import type { DirectionMode, SessionCard, StudyMode, WordList } from '../types'

const MODES: Array<{ id: StudyMode; title: string; description: string; icon: ReactNode }> = [
  {
    id: 'cards',
    title: 'Karteikarten',
    description: 'Umdrehen und selbst einschätzen – mit Wiederholung.',
    icon: <Layers className="size-5" />,
  },
  {
    id: 'choice',
    title: 'Multiple Choice',
    description: 'Antworten antippen – wie im Vokabeltest.',
    icon: <ListChecks className="size-5" />,
  },
  {
    id: 'quiz',
    title: 'Abfrage',
    description: 'Antwort eintippen und direkt prüfen lassen.',
    icon: <Keyboard className="size-5" />,
  },
  {
    id: 'sheet',
    title: 'Lernzettel',
    description: 'Alle Vokabeln auf einen Blick, zum Wiederholen.',
    icon: <BookOpenCheck className="size-5" />,
  },
]

const DIRECTIONS: Array<{ id: DirectionMode; title: string; description: string; icon: ReactNode }> = [
  {
    id: 'forward',
    title: 'Hinrichtung',
    description: 'Ausgangssprache → Zielsprache',
    icon: <ArrowRight className="size-4" />,
  },
  {
    id: 'backward',
    title: 'Rückrichtung',
    description: 'Zielsprache → Ausgangssprache',
    icon: <ArrowLeft className="size-4" />,
  },
  {
    id: 'mixed',
    title: 'Gemischt',
    description: 'Beide Richtungen zufällig',
    icon: <ArrowLeftRight className="size-4" />,
  },
]

interface ActiveSession {
  mode: StudyMode
  cards: SessionCard[]
  lists: WordList[]
}

export default function StudyPage() {
  const { lists, progress, settings, setStudyMode } = useStore()
  const difficulty = useMemo(
    () => getDifficulty(settings.profile, settings.stats),
    [settings.profile, settings.stats],
  )
  const device = useMemo(() => detectDevice(), [])
  const [params] = useSearchParams()
  const requestedList = params.get('list')

  const availableLists = useMemo(() => lists.filter((list) => list.words.length > 0), [lists])
  const [selected, setSelected] = useState<string[]>(() => {
    if (requestedList && lists.some((list) => list.id === requestedList)) return [requestedList]
    return lists.filter((list) => list.words.length > 0).map((list) => list.id)
  })
  const [mode, setMode] = useState<StudyMode>('cards')
  const [direction, setDirection] = useState<DirectionMode>(difficulty.defaultDirection)
  const [onlyUnlearned, setOnlyUnlearned] = useState(false)
  const [active, setActive] = useState<ActiveSession | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!active) return
    window.scrollTo(0, 0)
    document.body.classList.add('in-study-session')
    return () => {
      document.body.classList.remove('in-study-session')
      window.scrollTo(0, 0)
    }
  }, [active])

  const chosenLists = useMemo(
    () => lists.filter((list) => selected.includes(list.id)),
    [lists, selected],
  )
  const cardCount = countSession(chosenLists, { onlyUnlearned, progress })
  const sampleWord = chosenLists.find((list) => list.words.length > 0)?.words[0]

  const toggleList = (id: string) => {
    setError('')
    setSelected((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    )
  }

  const start = () => {
    if (!chosenLists.length) {
      setError('Wähle mindestens eine Liste aus.')
      return
    }
    const cards = buildSession(chosenLists, direction, { onlyUnlearned, progress })
    if (!cards.length) {
      setError(
        onlyUnlearned
          ? 'Alle Vokabeln sind bereits gelernt. Schalte „Nur offene Vokabeln“ aus, um alles zu wiederholen.'
          : 'Diese Listen enthalten noch keine Vokabeln.',
      )
      return
    }
    setError('')
    setActive({ mode, cards, lists: chosenLists })
  }

  if (active) {
    const content = (
      <div>
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => setActive(null)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition hover:text-ink"
          >
            <ArrowLeft className="size-4" />
            Lerneinstellungen
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="indigo">{MODES.find((item) => item.id === active.mode)?.title}</Badge>
            <Badge>{DIRECTIONS.find((item) => item.id === direction)?.title}</Badge>
            <Badge tone="amber">
              <Sparkles className="size-3" />
              {difficulty.label}
            </Badge>
          </div>
        </div>

        {active.mode === 'cards' && (
          <Flashcards cards={active.cards} difficulty={difficulty} onExit={() => setActive(null)} />
        )}
        {active.mode === 'choice' && (
          <ChoiceRound cards={active.cards} difficulty={difficulty} onExit={() => setActive(null)} />
        )}
        {active.mode === 'quiz' && (
          <Quiz cards={active.cards} difficulty={difficulty} onExit={() => setActive(null)} />
        )}
        {active.mode === 'sheet' && <WordSheet lists={active.lists} onExit={() => setActive(null)} />}
      </div>
    )

    if (settings.studyMode) {
      return <StudyFocus onExit={() => setStudyMode(false)}>{content}</StudyFocus>
    }
    return content
  }

  if (lists.length === 0) {
    return (
      <div>
        <PageHeader eyebrow="Lernmodus" title="Bereit zum Lernen?" />
        <div className="card mx-auto max-w-lg p-8 text-center">
          <div className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent">
            <GraduationCap className="size-6" />
          </div>
          <h2 className="text-base font-bold text-ink">Noch keine Vokabeln vorhanden</h2>
          <p className="mt-1 text-sm text-muted">
            Lege zuerst eine Liste an oder scanne eine Vokabelseite ein.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link to="/scan">
              <Button variant="primary">
                <Wand2 className="size-4" />
                Vokabeln scannen
              </Button>
            </Link>
            <Link to="/">
              <Button variant="secondary">Zur Übersicht</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        eyebrow="Lernmodus"
        title="Was möchtest du heute lernen?"
        description="Wähle Listen, Richtung und Modus. Hinweise und Abfragetiefe passen sich automatisch deinem Profil an."
        actions={
          <Badge tone="indigo">
            <Sparkles className="size-3" />
            {difficulty.label} · {profileSummary(settings.profile)}
          </Badge>
        }
      />

      <div className="mb-4 flex items-center gap-3 rounded-2xl bg-accent px-3.5 py-3 text-on-accent shadow-md shadow-accent/20">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/15">
          <GraduationCap className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-extrabold leading-tight">
            {cardCount} {cardCount === 1 ? 'Karte' : 'Karten'} ·{' '}
            {MODES.find((item) => item.id === mode)?.title}
          </p>
          <p className="text-[12px] font-semibold text-on-accent/75">
            {chosenLists.length} {chosenLists.length === 1 ? 'Liste' : 'Listen'} ausgewählt
          </p>
        </div>
        <button
          onClick={start}
          disabled={cardCount === 0}
          className="shrink-0 rounded-xl bg-surface px-4 py-2.5 text-[12px] font-black uppercase tracking-wide text-accent transition hover:bg-surface/90 disabled:opacity-50"
        >
          Starten
        </button>
      </div>
      {error && (
        <p className="mb-4 rounded-xl bg-warn-soft px-3.5 py-2.5 text-[12px] font-semibold leading-relaxed text-warn-ink">
          {error}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr] lg:items-start">
        <div className="space-y-4">
          <section className="card p-4 sm:p-5">
            <div className="mb-3 flex items-center gap-2">
              <Layers className="size-4 text-accent" />
              <h2 className="text-sm font-bold text-ink">Lernmodus</h2>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {MODES.map((item) => {
                const isActive = mode === item.id
                return (
                  <button
                    key={item.id}
                    onClick={() => setMode(item.id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      isActive
                        ? 'border-accent/40 bg-accent-soft ring-2 ring-accent/10'
                        : 'border-line bg-surface hover:border-accent/25 hover:bg-surface-2'
                    }`}
                  >
                    <div
                      className={`mb-2 grid size-8 place-items-center rounded-lg ${
                        isActive ? 'bg-accent text-on-accent' : 'bg-surface-2 text-muted'
                      }`}
                    >
                      {item.icon}
                    </div>
                    <p className={`text-[13px] font-bold ${isActive ? 'text-accent' : 'text-ink'}`}>
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-muted">{item.description}</p>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="card p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpenCheck className="size-4 text-accent" />
                <h2 className="text-sm font-bold text-ink">Listen &amp; Sprachen</h2>
              </div>
              <div className="flex gap-1">
                <button
                  className="rounded-lg px-2 py-1 text-[12px] font-semibold text-accent hover:bg-accent-soft"
                  onClick={() => setSelected(availableLists.map((list) => list.id))}
                >
                  Alle
                </button>
                <button
                  className="rounded-lg px-2 py-1 text-[12px] font-semibold text-muted hover:bg-surface-2"
                  onClick={() => setSelected([])}
                >
                  Keine
                </button>
              </div>
            </div>

            {availableLists.length === 0 ? (
              <p className="rounded-xl bg-surface-2 px-4 py-6 text-center text-sm text-muted">
                Es gibt noch keine Listen mit Vokabeln.
              </p>
            ) : (
              <div className="space-y-1.5">
                {availableLists.map((list) => {
                  const isSelected = selected.includes(list.id)
                  const mastery = listMastery(list, progress)
                  return (
                    <button
                      key={list.id}
                      onClick={() => toggleList(list.id)}
                      className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                        isSelected ? 'border-accent/30 bg-accent-soft/60' : 'border-transparent hover:bg-surface-2'
                      }`}
                    >
                      <span
                        className={`grid size-5 shrink-0 place-items-center rounded-md border transition ${
                          isSelected ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface'
                        }`}
                      >
                        {isSelected && <Check className="size-3.5" />}
                      </span>
                      <span className="flex min-w-0 flex-1 items-center gap-2">
                        <span className="text-base">{getLanguage(list.sourceLang).flag}</span>
                        <span className="text-[13px] font-semibold text-ink">
                          {getLanguage(list.sourceLang).name}
                        </span>
                        <ArrowRight className="size-3 text-subtle" />
                        <span className="text-base">{getLanguage(list.targetLang).flag}</span>
                        <span className="text-[13px] font-semibold text-ink">
                          {getLanguage(list.targetLang).name}
                        </span>
                      </span>
                      <span className="hidden min-w-0 flex-1 truncate text-right text-xs text-muted sm:block">
                        {list.name}
                      </span>
                      <span className="shrink-0 text-[12px] tabular-nums text-subtle">
                        {list.words.length} · {mastery.percent}%
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
            <p className="mt-3 text-[12px] text-subtle">
              Du kannst Listen mit unterschiedlichen Sprachen gleichzeitig auswählen – die Abfrage passt sich pro
              Karte an.
            </p>
          </section>

          <section className="card p-4 sm:p-5">
            <div className="mb-3 flex items-center gap-2">
              <ArrowLeftRight className="size-4 text-accent" />
              <h2 className="text-sm font-bold text-ink">Richtung</h2>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {DIRECTIONS.map((item) => {
                const isActive = direction === item.id
                return (
                  <button
                    key={item.id}
                    onClick={() => setDirection(item.id)}
                    className={`flex items-start gap-2 rounded-xl border p-3 text-left transition ${
                      isActive ? 'border-accent/40 bg-accent-soft' : 'border-line hover:bg-surface-2'
                    }`}
                  >
                    <span className={isActive ? 'mt-0.5 text-accent' : 'mt-0.5 text-subtle'}>
                      {item.icon}
                    </span>
                    <span>
                      <span className="block text-[13px] font-bold text-ink">{item.title}</span>
                      <span className="mt-0.5 block text-[12px] leading-relaxed text-muted">
                        {item.description}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
            {sampleWord && (
              <div className="mt-3 rounded-xl bg-surface-2 px-3 py-2.5 text-xs text-muted">
                Beispiel:{' '}
                <span className="font-semibold text-ink">
                  {direction === 'backward' ? sampleWord.translation : sampleWord.term}
                </span>{' '}
                →{' '}
                <span className="font-semibold text-ink">
                  {direction === 'backward' ? sampleWord.term : sampleWord.translation}
                </span>
              </div>
            )}
          </section>

          <section className="card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <BellOff className="size-4 text-accent" />
                <div>
                  <h2 className="text-sm font-bold text-ink">Study-Modus</h2>
                  <p className="text-[12px] text-muted">
                    Fokus-Ansicht ohne Navigation, mit „Nicht stören“-Hinweis für dein Gerät.
                  </p>
                </div>
              </div>
              <Switch checked={settings.studyMode} onChange={setStudyMode} label="Study-Modus" />
            </div>
            {settings.studyMode && (
              <div className="mt-3">
                <DndTip device={device} compact />
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-8">
          <section className="card overflow-hidden">
            <div className="bg-linear-to-br from-accent to-accent-strong p-5 text-on-accent">
              <div className="flex items-center gap-2 text-xs font-semibold opacity-80">
                <Sparkles className="size-3.5" />
                Deine Runde
              </div>
              <p className="mt-2 text-4xl font-extrabold tracking-tight">{cardCount}</p>
              <p className="text-sm opacity-80">
                {cardCount === 1 ? 'Karte' : 'Karten'} · {chosenLists.length}{' '}
                {chosenLists.length === 1 ? 'Liste' : 'Listen'}
              </p>
              <div className="mt-4 space-y-1.5">
                {chosenLists.slice(0, 4).map((list) => (
                  <div key={list.id} className="flex items-center gap-2 text-[12px] opacity-80">
                    <span className="size-1 rounded-full bg-current" />
                    <span className="truncate">{list.name}</span>
                  </div>
                ))}
                {chosenLists.length > 4 && (
                  <p className="text-[12px] opacity-70">+{chosenLists.length - 4} weitere</p>
                )}
              </div>
            </div>
            <div className="p-4">
              {error && (
                <p className="mb-3 rounded-lg bg-warn-soft px-3 py-2 text-[12px] font-medium leading-relaxed text-warn-ink">
                  {error}
                </p>
              )}
              <Button variant="primary" size="lg" className="w-full" onClick={start} disabled={cardCount === 0}>
                <GraduationCap className="size-4" />
                {mode === 'sheet'
                  ? 'Lernzettel öffnen'
                  : mode === 'choice'
                    ? 'Runde starten'
                    : 'Lernen starten'}
              </Button>
              <div className="mt-3 flex items-center justify-between text-[12px] text-subtle">
                <span>{onlyUnlearned ? 'Nur offene' : 'Alle'} Vokabeln</span>
                <span>
                  {MODES.find((item) => item.id === mode)?.title} ·{' '}
                  {DIRECTIONS.find((item) => item.id === direction)?.title}
                </span>
              </div>
            </div>
          </section>

          <section className="card p-4">
            <div className="mb-2 flex items-center gap-2">
              <Sparkles className="size-3.5 text-accent" />
              <p className="text-[12px] font-bold uppercase tracking-wide text-muted">Angepasst an dich</p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone="indigo">{difficulty.label}</Badge>
              <span className="text-[12px] text-muted">{profileSummary(settings.profile)}</span>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-muted">{difficulty.description}</p>
            <Link
              to="/einstellungen"
              className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-accent hover:underline"
            >
              Profil anpassen
              <ArrowRight className="size-3" />
            </Link>
          </section>

          <section className="card p-4 sm:p-5">
            <div className="mb-3 flex items-center gap-2">
              <Settings2 className="size-4 text-accent" />
              <h2 className="text-sm font-bold text-ink">Optionen</h2>
            </div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[13px] font-semibold text-ink">Nur offene Vokabeln</p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-muted">
                  Gelernte Vokabeln werden übersprungen.
                </p>
              </div>
              <Switch
                checked={onlyUnlearned}
                onChange={(value) => {
                  setOnlyUnlearned(value)
                  setError('')
                }}
                label="Nur offene Vokabeln"
              />
            </div>
          </section>

          {chosenLists.length > 0 && (
            <div className="card p-4">
              <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-subtle">Fortschritt</p>
              {chosenLists.slice(0, 4).map((list) => {
                const mastery = listMastery(list, progress)
                return (
                  <div key={list.id} className="mb-2.5 last:mb-0">
                    <div className="mb-1 flex items-center justify-between text-[12px]">
                      <span className="truncate pr-2 font-medium text-muted">{list.name}</span>
                      <span className="shrink-0 tabular-nums text-subtle">{mastery.percent}%</span>
                    </div>
                    <ProgressBar value={mastery.percent} />
                  </div>
                )
              })}
            </div>
          )}

          <Link
            to="/scan"
            className="flex items-center gap-2 rounded-xl border border-dashed border-line px-3 py-2.5 text-xs font-semibold text-muted transition hover:border-accent/40 hover:text-accent"
          >
            <Plus className="size-4" />
            Neue Vokabeln scannen
          </Link>
        </aside>
      </div>
    </div>
  )
}

