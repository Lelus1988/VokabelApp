import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, Check, Moon, Palette, Sparkles, Sun, UserRound, Wand2 } from 'lucide-react'
import { useStore } from '../store'
import { Button } from './ui'
import { LanguagePicker, GradePicker, SchoolTypePicker } from './profile/ProfileFields'
import { AccentPicker, BackgroundField, ThemeCards } from './design/DesignFields'
import { getDifficulty, profileSummary } from '../lib/difficulty'
import { getLanguage } from '../lib/languages'

const STEPS = [
  { title: 'Dein Profil', icon: <UserRound className="size-4" /> },
  { title: 'Deine Sprachen', icon: <BookOpen className="size-4" /> },
  { title: 'Dein Design', icon: <Palette className="size-4" /> },
]

export function Onboarding() {
  const navigate = useNavigate()
  const { settings, updateDesign, completeOnboarding } = useStore()
  const { design } = settings

  const [step, setStep] = useState(0)
  const [grade, setGrade] = useState(settings.profile.grade)
  const [schoolType, setSchoolType] = useState(settings.profile.schoolType)
  const [languages, setLanguages] = useState<string[]>(
    settings.profile.languages.length ? settings.profile.languages : ['en'],
  )
  const [error, setError] = useState('')

  const preview = getDifficulty(
    { onboarded: false, grade, schoolType, languages },
    { answered: 0, correct: 0, daily: {} },
  )

  const toggleLanguage = (code: string) => {
    setError('')
    setLanguages((current) =>
      current.includes(code) ? current.filter((value) => value !== code) : [...current, code],
    )
  }

  const next = () => {
    if (step === 1 && languages.length === 0) {
      setError('Wähle mindestens eine Sprache aus.')
      return
    }
    if (step < STEPS.length - 1) {
      setStep((value) => value + 1)
      return
    }
    completeOnboarding({ grade, schoolType, languages })
    navigate('/', { replace: true })
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8 sm:px-6">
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
              <p className="text-[11px] font-medium text-muted">Dein Einstieg</p>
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
            <span className="hidden rounded-full bg-surface/80 px-3 py-1 text-[11px] font-semibold text-muted ring-1 ring-line sm:block">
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
                  <div key={item.title} className="flex items-center gap-2">
                    <span
                      className={`grid size-7 place-items-center rounded-full text-[11px] font-bold transition ${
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

          <div key={step} className="animate-fade-up px-5 py-6 sm:px-8 sm:py-8">
            {step === 0 && (
              <div className="space-y-6">
                <div>
                  <h1 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                    Schön, dass du da bist.
                  </h1>
                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
                    Sag mir kurz, wo du stehst. Damit passe ich Vokabeln, Hinweise und die Schwierigkeit der
                    Abfragen an dich an.
                  </p>
                </div>
                <GradePicker value={grade} onChange={setGrade} />
                <SchoolTypePicker value={schoolType} onChange={setSchoolType} />
                <div className="flex flex-wrap items-center gap-2 rounded-xl bg-surface-2 px-3.5 py-3">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-subtle">Dein Niveau</span>
                  <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-bold text-accent">
                    {preview.label}
                  </span>
                  <span className="text-[11px] text-muted">
                    {profileSummary({ onboarded: false, grade, schoolType, languages })} · {preview.description}
                  </span>
                </div>
              </div>
            )}

            {step === 1 && (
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
                  <div className="rounded-xl bg-surface-2 px-3.5 py-3 text-[11px] leading-relaxed text-muted">
                    Deine Auswahl: {languages.map((code) => getLanguage(code).name).join(', ')}. Alles auf
                    Deutsch als Zielsprache – die Richtung kannst du beim Lernen jederzeit umdrehen.
                  </div>
                )}
                {error && <p className="text-xs font-semibold text-danger-ink">{error}</p>}
              </div>
            )}

            {step === 2 && (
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
                <div className="flex flex-wrap items-center gap-2 rounded-xl bg-surface-2 px-3.5 py-3 text-[11px] text-muted">
                  <Sparkles className="size-3.5 text-accent" />
                  {profileSummary({ onboarded: false, grade, schoolType, languages })} ·{' '}
                  {languages.map((code) => getLanguage(code).name).join(', ')} · {preview.label}
                </div>
              </div>
            )}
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

        <p className="mx-auto mt-4 w-fit rounded-full bg-surface/80 px-3.5 py-1.5 text-center text-[11px] leading-relaxed text-muted backdrop-blur">
          Deine Angaben bleiben lokal auf diesem Gerät. Du kannst sie jederzeit in den Einstellungen ändern.
        </p>
      </div>
    </div>
  )
}
