import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  GraduationCap,
  Moon,
  Palette,
  Sparkles,
  Sun,
  UserRound,
  Wand2,
} from 'lucide-react'
import { useStore } from '../store'
import { Button } from './ui'
import { LanguagePicker, GradePicker, SchoolTypePicker, DevicePicker } from './profile/ProfileFields'
import { AccentPicker, BackgroundField, ThemeCards } from './design/DesignFields'
import { getDifficulty, profileSummary } from '../lib/difficulty'
import { getLanguage } from '../lib/languages'
import { detectDeviceKind, resolveDeviceKind } from '../lib/device'
import type { DeviceChoice } from '../types'

const NAME_HINTS = ['Emilio', 'Oliver', 'Fine', 'Levi']

const STEPS = [
  { title: 'Du & Gerät', icon: <UserRound className="size-4" /> },
  { title: 'Dein Profil', icon: <GraduationCap className="size-4" /> },
  { title: 'Deine Sprachen', icon: <BookOpen className="size-4" /> },
  { title: 'Dein Design', icon: <Palette className="size-4" /> },
]

export function Onboarding() {
  const navigate = useNavigate()
  const { settings, updateDesign, completeOnboarding } = useStore()
  const { design } = settings

  const [step, setStep] = useState(0)
  const [name, setName] = useState(settings.profile.name)
  const [device, setDevice] = useState<DeviceChoice>(settings.profile.device)
  const [hintIndex, setHintIndex] = useState(0)
  const [hintVisible, setHintVisible] = useState(true)

  // While the name field is empty, its hint cycles through sample names and
  // fades out before each change so the swap never looks like a jump.
  useEffect(() => {
    if (name.trim()) return
    setHintVisible(true)
    // The fade length comes from the motion level, so the next name only swaps
    // in once the previous one has fully faded away.
    const fadeMs = () => {
      const value = Number.parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--motion-fade'),
      )
      return Number.isFinite(value) ? value : 620
    }
    let swap: number | undefined
    const timer = window.setInterval(() => {
      setHintVisible(false)
      swap = window.setTimeout(() => {
        setHintIndex((index) => (index + 1) % NAME_HINTS.length)
        setHintVisible(true)
      }, fadeMs() + 60)
    }, 4800)
    return () => {
      window.clearInterval(timer)
      if (swap) window.clearTimeout(swap)
    }
  }, [name])
  const [detected] = useState(detectDeviceKind)

  // Preview the chosen device profile while the onboarding is open.
  useEffect(() => {
    document.documentElement.dataset.device = resolveDeviceKind(device)
  }, [device])

  const [grade, setGrade] = useState(settings.profile.grade)
  const [schoolType, setSchoolType] = useState(settings.profile.schoolType)
  const [languages, setLanguages] = useState<string[]>(
    settings.profile.languages.length ? settings.profile.languages : ['en'],
  )
  const [error, setError] = useState('')

  // All steps live in one horizontal track. The active page defines the height,
  // measured so the card grows or shrinks smoothly instead of jumping.
  const trackRef = useRef<HTMLDivElement>(null)
  const [trackHeight, setTrackHeight] = useState<number>()

  useLayoutEffect(() => {
    const panel = trackRef.current?.children[step] as HTMLElement | undefined
    if (!panel) return
    const measure = () => setTrackHeight(panel.offsetHeight)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(panel)
    return () => observer.disconnect()
  }, [step])

  // Keep keyboard focus with the page that just slid in instead of dropping it on <body>.
  // Only react to real step changes, so the first page keeps its field autofocus.
  const lastStep = useRef(step)
  useEffect(() => {
    if (lastStep.current === step) return
    lastStep.current = step
    const panel = trackRef.current?.children[step] as HTMLElement | undefined
    panel?.focus({ preventScroll: true })
  }, [step])

  const preview = getDifficulty(
    { onboarded: false, name, device, grade, schoolType, languages },
    { answered: 0, correct: 0, daily: {} },
  )

  const toggleLanguage = (code: string) => {
    setError('')
    setLanguages((current) =>
      current.includes(code) ? current.filter((value) => value !== code) : [...current, code],
    )
  }

  const next = () => {
    if (step === 0 && !name.trim()) {
      setError('Sag mir bitte kurz, wie du heißt.')
      return
    }
    if (step === 2 && languages.length === 0) {
      setError('Wähle mindestens eine Sprache aus.')
      return
    }
    if (step < STEPS.length - 1) {
      setStep((value) => value + 1)
      return
    }
    completeOnboarding({ name, device, grade, schoolType, languages })
    navigate('/', { replace: true })
  }

  return (
    <div className="app-screen relative flex items-center justify-center overflow-hidden px-4 py-8 sm:px-6">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="animate-drift absolute -left-32 -top-24 size-[420px] rounded-full bg-accent/15 blur-3xl" />
        <div className="animate-drift absolute -bottom-32 -right-24 size-[380px] rounded-full bg-accent-strong/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="grid size-10 place-items-center rounded-xl bg-linear-to-br from-accent to-accent-strong text-on-accent shadow-lg shadow-accent/25">
              <BookOpen className="size-5" />
            </div>
            <div>
              <p className="text-[15px] font-extrabold leading-tight tracking-tight text-ink">Vokabula</p>
              <p className="text-[12px] font-medium text-muted">Dein Einstieg</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-0.5 rounded-full bg-surface/80 p-1 ring-1 ring-line">
              {(
                [
                  { id: 'light', label: 'Hell', icon: <Sun className="size-3.5" /> },
                  { id: 'dark', label: 'Dunkel', icon: <Moon className="size-3.5" /> },
                  { id: 'custom', label: 'Eigenes Design', icon: <Wand2 className="size-3.5" /> },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => updateDesign({ theme: mode.id })}
                  aria-label={mode.label}
                  aria-pressed={design.theme === mode.id}
                  title={mode.label}
                  className={`grid size-7 place-items-center rounded-full transition ${
                    design.theme === mode.id
                      ? 'bg-accent text-on-accent'
                      : 'text-subtle hover:bg-surface-2 hover:text-ink'
                  }`}
                >
                  {mode.icon}
                </button>
              ))}
            </div>
            <span className="hidden rounded-full bg-surface/80 px-3 py-1 text-[12px] font-semibold text-muted ring-1 ring-line sm:block">
              Schritt {step + 1} von {STEPS.length}
            </span>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="border-b border-line px-5 py-4 sm:px-8">
            <div className="flex items-center justify-between gap-2">
              {STEPS.map((item, index) => {
                const active = index === step
                const done = index < step
                return (
                  <div
                    key={item.title}
                    aria-current={active ? 'step' : undefined}
                    className="flex items-center gap-2"
                  >
                    <span
                      className={`grid size-7 place-items-center rounded-full text-[12px] font-bold transition ${
                        active
                          ? 'bg-accent text-on-accent'
                          : done
                            ? 'bg-ok-soft text-ok-ink'
                            : 'bg-surface-2 text-subtle'
                      }`}
                    >
                      {done ? <Check className="size-3.5" /> : item.icon}
                    </span>
                    <span
                      className={`hidden text-xs font-semibold sm:block ${
                        active ? 'text-ink' : 'text-subtle'
                      }`}
                    >
                      {item.title}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="onboarding-track" style={{ height: trackHeight }}>
            <div
              ref={trackRef}
              className="onboarding-track-inner flex items-start"
              style={{ transform: `translate3d(-${step * 100}%, 0, 0)` }}
            >
              <div
                className="w-full shrink-0 px-5 py-6 focus:outline-none sm:px-8 sm:py-8"
                tabIndex={-1}
                inert={step !== 0}
              >
              <div className="space-y-6">
                <div>
                  <h1 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                    Wie heißt du?
                  </h1>
                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
                    Ich begrüße dich beim Lernen mit deinem Namen. Sag mir außerdem, auf welchem Gerät du
                    lernst – danach richten sich Schriftgröße und Seitenverhältnis.
                  </p>
                </div>
                <div>
                  <label className="label" htmlFor="onboarding-name">
                    Dein Name
                  </label>
                  <div className="relative">
                    <input
                      id="onboarding-name"
                      autoFocus
                      className="field"
                      maxLength={30}
                      value={name}
                      onChange={(event) => {
                        setName(event.target.value)
                        setError('')
                      }}
                      onKeyDown={(event) => event.key === 'Enter' && next()}
                    />
                    <span
                      aria-hidden
                      className={`name-hint pointer-events-none absolute inset-y-0 left-[0.95rem] flex items-center text-sm text-subtle ${
                        !name && hintVisible ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      z. B. {NAME_HINTS[hintIndex]}
                    </span>
                  </div>
                </div>
                <DevicePicker value={device} onChange={setDevice} detected={detected} />
                {error && <p className="text-xs font-semibold text-danger-ink">{error}</p>}
              </div>
              </div>

              <div
                className="w-full shrink-0 px-5 py-6 focus:outline-none sm:px-8 sm:py-8"
                tabIndex={-1}
                inert={step !== 1}
              >
              <div className="space-y-6">
                <div>
                  <h1 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                    Schön, dass du da bist{name.trim() ? `, ${name.trim()}` : ''}.
                  </h1>
                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
                    Sag mir kurz, wo du stehst. Damit passe ich Vokabeln, Hinweise und die Schwierigkeit der
                    Abfragen an dich an.
                  </p>
                </div>
                <GradePicker value={grade} onChange={setGrade} />
                <SchoolTypePicker value={schoolType} onChange={setSchoolType} />
                <div className="flex flex-wrap items-center gap-2 rounded-xl bg-surface-2 px-3.5 py-3">
                  <span className="text-[12px] font-semibold uppercase tracking-wide text-subtle">Dein Niveau</span>
                  <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[12px] font-bold text-accent">
                    {preview.label}
                  </span>
                  <span className="text-[12px] text-muted">
                    {profileSummary({ onboarded: false, name, device, grade, schoolType, languages })} · {preview.description}
                  </span>
                </div>
              </div>
              </div>

              <div
                className="w-full shrink-0 px-5 py-6 focus:outline-none sm:px-8 sm:py-8"
                tabIndex={-1}
                inert={step !== 2}
              >
              <div className="space-y-6">
                <div>
                  <h1 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                    Welche Sprachen möchtest du lernen?
                  </h1>
                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
                    Du kannst mehrere auswählen. Ich lege dir direkt eine Startliste für Klasse {grade} an – mit
                    Vokabeln für Englisch, Spanisch und Französisch.
                  </p>
                </div>
                <LanguagePicker selected={languages} onToggle={toggleLanguage} />
                {languages.length > 0 && (
                  <div className="rounded-xl bg-surface-2 px-3.5 py-3 text-[12px] leading-relaxed text-muted">
                    Deine Auswahl: {languages.map((code) => getLanguage(code).name).join(', ')}. Alles auf
                    Deutsch als Zielsprache – die Richtung kannst du beim Lernen jederzeit umdrehen.
                  </div>
                )}
                {error && <p className="text-xs font-semibold text-danger-ink">{error}</p>}
              </div>
              </div>

              <div
                className="w-full shrink-0 px-5 py-6 focus:outline-none sm:px-8 sm:py-8"
                tabIndex={-1}
                inert={step !== 3}
              >
              <div className="space-y-6">
                <div>
                  <h1 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                    Fühl dich wohl beim Lernen.
                  </h1>
                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
                    Alles ist sofort live – du kannst Farben und Hintergrund später in den Einstellungen
                    ändern.
                  </p>
                </div>
                <ThemeCards value={design.theme} onChange={(theme) => updateDesign({ theme })} />
                <AccentPicker value={design.accent} onChange={(accent) => updateDesign({ accent })} />
                <BackgroundField
                  value={design.backgroundImage}
                  onChange={(backgroundImage) =>
                    updateDesign({
                      backgroundImage,
                      ...(backgroundImage ? { theme: 'custom' as const } : {}),
                    })
                  }
                />
                <div className="flex flex-wrap items-center gap-2 rounded-xl bg-surface-2 px-3.5 py-3 text-[12px] text-muted">
                  <Sparkles className="size-3.5 text-accent" />
                  {profileSummary({ onboarded: false, name, device, grade, schoolType, languages })} ·{' '}
                  {languages.map((code) => getLanguage(code).name).join(', ')} · {preview.label}
                </div>
              </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-4 sm:px-8">
            <Button variant="ghost" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}>
              <ArrowLeft className="size-4" />
              Zurück
            </Button>
            <Button variant="primary" onClick={next}>
              {step === STEPS.length - 1 ? (
                <>
                  Los geht&apos;s
                  <Sparkles className="size-4" />
                </>
              ) : (
                <>
                  Weiter
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </div>
        </div>

        <p className="mx-auto mt-4 w-fit rounded-full bg-surface/80 px-3.5 py-1.5 text-center text-[12px] leading-relaxed text-muted backdrop-blur">
          Deine Angaben bleiben lokal auf diesem Gerät. Du kannst sie jederzeit in den Einstellungen ändern.
        </p>
      </div>
    </div>
  )
}
