import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Flame,
  GraduationCap,
  Layers,
  MessageCircle,
  MoreHorizontal,
  Plus,
  ScanLine,
  Settings,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react'
import { useStore } from '../store'
import { Badge, Button, Modal } from '../components/ui'
import { ProgressRing } from '../components/ProgressRing'
import { ActivityChart } from '../components/ActivityChart'
import { ReadAloudModal } from '../components/ReadAloudModal'
import { BackupDialog } from '../components/BackupPanel'
import { getLanguage, LANGUAGES } from '../lib/languages'
import { getDifficulty, profileSummary } from '../lib/difficulty'
import { boxCounts, lastSevenDays, streakFromStats } from '../lib/stats'

function QuickAction({
  label,
  tone,
  icon,
  onClick,
}: {
  label: string
  tone: string
  icon: React.ReactNode
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-2 rounded-2xl px-2 py-3 transition hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/20"
    >
      <span className={`grid size-11 place-items-center rounded-[15px] shadow-sm ${tone}`}>
        {icon}
      </span>
      <span className="text-[12px] font-extrabold leading-tight text-ink">{label}</span>
    </button>
  )
}

export default function Dashboard() {
  const { lists, progress, settings, createList, deleteList } = useStore()
  const navigate = useNavigate()
  const difficulty = getDifficulty(settings.profile, settings.stats)
  const greetingName = settings.profile.name.trim()

  const [creating, setCreating] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const [readAloud, setReadAloud] = useState(false)
  const [backup, setBackup] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [name, setName] = useState('')
  const [sourceLang, setSourceLang] = useState(settings.profile.languages[0] ?? 'en')
  const [targetLang, setTargetLang] = useState('de')
  const [error, setError] = useState('')
  const [selectedLang, setSelectedLang] = useState(
    lists[0]?.sourceLang ?? settings.profile.languages[0] ?? 'en',
  )

  const uniqueLangs = useMemo(() => {
    const codes = new Set(lists.map((list) => list.sourceLang))
    for (const code of settings.profile.languages) codes.add(code)
    return [...codes]
  }, [lists, settings.profile.languages])

  const activeLang = uniqueLangs.includes(selectedLang) ? selectedLang : (uniqueLangs[0] ?? 'en')
  const languageLists = lists.filter((list) => list.sourceLang === activeLang)
  const featured = languageLists[0]
  const words = languageLists.flatMap((list) => list.words)
  const known = words.filter((word) => progress[word.id]?.known).length
  const percent = words.length ? Math.round((known / words.length) * 100) : 0
  const boxes = boxCounts(languageLists, progress)
  const practising = boxes.slice(1, 5).reduce((sum, count) => sum + count, 0)
  const streak = streakFromStats(settings.stats)
  const weekAnswered = lastSevenDays(settings.stats).reduce((sum, day) => sum + day.answered, 0)
  const accuracy = settings.stats.answered
    ? Math.round((settings.stats.correct / settings.stats.answered) * 100)
    : 0
  const listToDelete = lists.find((list) => list.id === deleteTarget)

  const openCreate = () => {
    setSourceLang(activeLang)
    setTargetLang(activeLang === 'de' ? 'en' : 'de')
    setError('')
    setCreating(true)
  }

  const submit = () => {
    if (sourceLang === targetLang) {
      setError('Ausgangs- und Zielsprache müssen unterschiedlich sein.')
      return
    }
    const list = createList({ name: name.trim() || 'Neue Lektion', sourceLang, targetLang })
    setCreating(false)
    setName('')
    setError('')
    setSelectedLang(sourceLang)
    navigate(`/liste/${list.id}`)
  }

  const openFeatured = () => {
    if (featured) navigate(`/lernen?list=${featured.id}`)
    else openCreate()
  }

  const listPercent = (wordCount: number, knownCount: number) =>
    wordCount ? Math.round((knownCount / wordCount) * 100) : 0

  return (
    <div className="pb-2">
      <div className="mb-3 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-subtle">
            Dein Lernbereich
          </p>
          <h1 className="mt-1 truncate text-[20px] font-black tracking-tight text-ink">
            Hallo{greetingName ? `, ${greetingName}` : ''}!
          </h1>
        </div>
        <button
          onClick={() => navigate('/scan')}
          className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-[12px] font-extrabold text-ink ring-1 ring-line transition hover:bg-surface-2"
        >
          <ScanLine className="size-3.5 text-accent" />
          Scannen
        </button>
      </div>

      <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {uniqueLangs.map((code) => {
          const language = getLanguage(code)
          const active = code === activeLang
          return (
            <button
              key={code}
              onClick={() => setSelectedLang(code)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2.5 text-[13px] font-extrabold transition ${
                active
                  ? 'bg-accent text-on-accent shadow-md shadow-accent/20'
                  : 'bg-surface text-muted ring-1 ring-line hover:bg-surface-2'
              }`}
            >
              <span className="text-base leading-none" aria-hidden>
                {language.flag}
              </span>
              {language.name}
            </button>
          )
        })}
        <button
          onClick={openCreate}
          aria-label="Neue Sprache oder Lektion anlegen"
          className="grid size-11 shrink-0 place-items-center rounded-2xl border-2 border-dashed border-accent/35 text-accent transition hover:bg-accent-soft"
        >
          <Plus className="size-5" />
        </button>
      </div>

      <button
        onClick={() => navigate('/klassen')}
        className="mt-2 flex w-full items-center gap-2 rounded-2xl bg-accent-soft px-3.5 py-2.5 text-left transition hover:bg-accent/15"
      >
        <Sparkles className="size-3.5 shrink-0 text-accent" />
        <span className="min-w-0 flex-1 text-[12px] font-extrabold text-accent">
          {profileSummary(settings.profile)} · Niveau {difficulty.label}
        </span>
        <ChevronRight className="size-3.5 shrink-0 text-accent" />
      </button>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <button
          onClick={openFeatured}
          className="group relative h-[218px] overflow-hidden rounded-[26px] bg-[#e85a12] text-left shadow-lg shadow-accent/20 transition hover:shadow-xl"
        >
          <img
            src="/lesson-cover.jpg"
            alt=""
            className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-[#f4610b]/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#4a1900]/96 via-[#8a3204]/55 to-[#b84304]/15" />
          <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-white/20 text-white backdrop-blur-sm">
            <ArrowRight className="size-4" />
          </span>
          <div className="absolute inset-x-0 bottom-0 p-4 text-white">
            <p className="text-[12px] font-extrabold uppercase tracking-[0.14em] text-white">
              {featured ? 'Weiterlernen' : 'Loslegen'}
            </p>
            <p className="mt-1 line-clamp-2 text-[16px] font-black leading-tight">
              {featured?.name ?? 'Erste Lektion'}
            </p>
            <p className="mt-0.5 text-[12px] font-semibold text-white/95">
              {featured?.words.length ?? 0} Vokabeln
            </p>
          </div>
        </button>

        <button
          onClick={() => navigate('/lernen')}
          className="card flex h-[218px] flex-col items-center justify-between p-4 text-left transition hover:border-accent/25"
        >
          <span className="flex w-full items-center justify-between text-[14px] font-extrabold">
            Übungen
            <ChevronRight className="size-4 text-subtle" />
          </span>
          <ProgressRing percent={percent} size={112} />
          <span className="rounded-full bg-surface-2 px-3 py-1 text-[12px] font-bold text-muted">
            {words.length} Vokabeln
          </span>
        </button>
      </div>

      <button
        onClick={() => navigate('/lernen')}
        className="card mt-3 w-full p-4 text-left transition hover:border-accent/25"
      >
        <span className="mb-3 flex items-center justify-between">
          <span className="text-[15px] font-extrabold">Karteikasten</span>
          <ChevronRight className="size-4 text-subtle" />
        </span>
        <span className="grid grid-cols-6 gap-1.5">
          {boxes.map((count, index) => (
            <span
              key={index}
              className="flex flex-col items-center gap-1 rounded-xl bg-surface-2 py-2.5"
            >
              <span className="text-[19px] font-black leading-none text-ink">{index + 1}</span>
              <span className="text-[12px] font-semibold text-muted">{count}</span>
            </span>
          ))}
        </span>
        <span className="mt-3 grid grid-cols-3 divide-x divide-line border-t border-line pt-3 text-center">
          <span className="px-1">
            <span className="block text-[13px] font-black text-ink">{boxes[0]}</span>
            <span className="text-[12px] font-semibold text-muted">Ungelernt</span>
          </span>
          <span className="px-1">
            <span className="block text-[13px] font-black text-ink">{practising}</span>
            <span className="text-[12px] font-semibold text-muted">In Übung</span>
          </span>
          <span className="px-1">
            <span className="block text-[13px] font-black text-ink">{boxes[5]}</span>
            <span className="text-[12px] font-semibold text-muted">Gelernt</span>
          </span>
        </span>
      </button>

      <section className="card mt-3 grid grid-cols-2 gap-1 p-2" aria-label="Schnellaktionen">
        <QuickAction
          label="Vorlesen"
          tone="bg-info text-on-info"
          icon={<Volume2 className="size-5" />}
          onClick={() => setReadAloud(true)}
        />
        <QuickAction
          label="Import & Export"
          tone="bg-accent text-on-accent"
          icon={<ArrowLeftRight className="size-5" />}
          onClick={() => setBackup(true)}
        />
        <QuickAction
          label="Karteikarten"
          tone="bg-[#f2b21b] text-[#3a2606]"
          icon={<Layers className="size-5" />}
          onClick={() => navigate('/lernen')}
        />
        <QuickAction
          label="Mehr"
          tone="bg-surface-2 text-muted"
          icon={<MoreHorizontal className="size-5" />}
          onClick={() => setMoreOpen(true)}
        />
      </section>

      <section className="card mt-3 p-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-[15px] font-extrabold">Statistik</h2>
          <ChevronRight className="size-4 text-subtle" />
        </div>
        <div className="grid grid-cols-[76px_1fr] items-center gap-3">
          <div className="text-center">
            <div className="mx-auto grid size-[62px] place-items-center rounded-full bg-accent text-on-accent shadow-md shadow-accent/20">
              <Flame className="size-7" />
            </div>
            <p className="mt-2 text-[12px] font-bold text-subtle">Tage Streak</p>
            <p className="text-[20px] font-black leading-none text-ink">{streak}</p>
          </div>
          <ActivityChart stats={settings.stats} />
        </div>
        <p className="mt-1 text-[12px] font-semibold text-subtle">
          {weekAnswered} Antworten in den letzten 7 Tagen · {accuracy}% richtig
        </p>
      </section>

      <section className="mt-5">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-[18px] font-black tracking-tight">Lektionen</h2>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-1 rounded-full bg-surface px-3 py-1.5 text-[12px] font-extrabold text-ink ring-1 ring-line transition hover:bg-surface-2"
          >
            <Plus className="size-3.5" />
            Neu
          </button>
        </div>

        {languageLists.length === 0 ? (
          <button
            onClick={openCreate}
            className="flex w-full flex-col items-center justify-center gap-2 rounded-[24px] border-2 border-dashed border-accent/30 bg-surface/60 px-5 py-9 text-accent transition hover:bg-accent-soft"
          >
            <span className="grid size-11 place-items-center rounded-full bg-accent-soft">
              <Plus className="size-5" />
            </span>
            <span className="text-sm font-extrabold">Erste Lektion anlegen</span>
            <span className="text-[12px] font-semibold text-subtle">
              Per Hand, Scan oder Import
            </span>
          </button>
        ) : (
          <div className="stagger space-y-2">
            {languageLists.map((list) => {
              const listKnown = list.words.filter((word) => progress[word.id]?.known).length
              const value = listPercent(list.words.length, listKnown)
              return (
                <div key={list.id} className="card flex items-center gap-1 p-3">
                  <button
                    onClick={() => navigate(`/lernen?list=${list.id}`)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-accent-soft text-accent">
                      <BookOpen className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-extrabold text-ink">
                        {list.name}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1 text-[12px] font-semibold text-subtle">
                        {list.words.length} Vokabeln
                        <span aria-hidden>·</span>
                        {value}%
                      </span>
                      <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-surface-3">
                        <span
                          className="block h-full rounded-full bg-accent"
                          style={{ width: `${value}%` }}
                        />
                      </span>
                    </span>
                  </button>
                  <button
                    onClick={() => setDeleteTarget(list.id)}
                    aria-label={`Liste ${list.name} löschen`}
                    className="grid size-8 place-items-center rounded-full text-subtle transition hover:bg-danger-soft hover:text-danger-ink"
                  >
                    <Trash2 className="size-4" />
                  </button>
                  <button
                    onClick={() => navigate(`/lernen?list=${list.id}`)}
                    aria-label={`${list.name} lernen`}
                    className="grid size-8 place-items-center rounded-full text-subtle transition hover:bg-surface-2 hover:text-ink"
                  >
                    <GraduationCap className="size-4" />
                  </button>
                </div>
              )
            })}
            <button
              onClick={openCreate}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-accent/25 px-4 py-3 text-[12px] font-extrabold text-accent transition hover:bg-accent-soft"
            >
              <Plus className="size-4" />
              Weitere Lektion
            </button>
          </div>
        )}
      </section>

      <Modal
        open={creating}
        title="Neue Lektion"
        description="Lege die Sprachen fest – Vokabeln kannst du danach eingeben oder scannen."
        onClose={() => setCreating(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreating(false)}>
              Abbrechen
            </Button>
            <Button variant="primary" onClick={submit}>
              Lektion erstellen
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="label" htmlFor="list-name">
              Name der Lektion
            </label>
            <input
              id="list-name"
              autoFocus
              className="field"
              placeholder="z. B. Lektion 16"
              value={name}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && submit()}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="source-lang">
                Ausgangssprache
              </label>
              <select
                id="source-lang"
                className="field"
                value={sourceLang}
                onChange={(event) => setSourceLang(event.target.value)}
              >
                {LANGUAGES.map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.flag} {language.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="target-lang">
                Zielsprache
              </label>
              <select
                id="target-lang"
                className="field"
                value={targetLang}
                onChange={(event) => setTargetLang(event.target.value)}
              >
                {LANGUAGES.map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.flag} {language.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {error && <p className="text-sm font-medium text-danger-ink">{error}</p>}
          <div className="rounded-2xl bg-surface-2 p-3 text-xs leading-relaxed text-muted">
            <Badge tone="indigo" className="mb-2">
              Tipp
            </Badge>
            <p>
              Die Richtung lässt sich später beim Lernen umdrehen – du kannst also sowohl von der
              Ausgangs- als auch von der Zielsprache aus abfragen.
            </p>
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(listToDelete)}
        title="Liste löschen?"
        onClose={() => setDeleteTarget(null)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Abbrechen
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (deleteTarget) deleteList(deleteTarget)
                setDeleteTarget(null)
              }}
            >
              <Trash2 className="size-4" />
              Endgültig löschen
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-muted">
          „{listToDelete?.name}“ und alle {listToDelete?.words.length ?? 0} Vokabeln werden entfernt.
          Der Lernfortschritt dieser Liste geht ebenfalls verloren.
        </p>
      </Modal>

      <Modal open={moreOpen} title="Mehr" onClose={() => setMoreOpen(false)}>
        <div className="grid grid-cols-2 gap-2">
          {[
            {
              label: 'Vokabeln scannen',
              icon: <ScanLine className="size-5" />,
              action: () => navigate('/scan'),
            },
            {
              label: 'KI-Chat',
              icon: <MessageCircle className="size-5" />,
              action: () => navigate('/chat'),
            },
            {
              label: 'Alle Lektionen',
              icon: <Layers className="size-5" />,
              action: () => navigate('/klassen'),
            },
            {
              label: 'Einstellungen',
              icon: <Settings className="size-5" />,
              action: () => navigate('/einstellungen'),
            },
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => {
                setMoreOpen(false)
                item.action()
              }}
              className="flex flex-col items-start gap-3 rounded-2xl bg-surface-2 p-4 text-left transition hover:bg-surface-3"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-surface text-accent">
                {item.icon}
              </span>
              <span className="text-[12px] font-extrabold text-ink">{item.label}</span>
            </button>
          ))}
        </div>
      </Modal>

      <ReadAloudModal open={readAloud} onClose={() => setReadAloud(false)} />
      <BackupDialog open={backup} onClose={() => setBackup(false)} />
    </div>
  )
}
