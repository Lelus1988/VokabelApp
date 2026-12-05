import {
  BellOff,
  GraduationCap,
  HardDrive,
  MessageCircle,
  Palette,
  RotateCcw,
  Sparkles,
  Wand2,
} from 'lucide-react'
import { useStore } from '../store'
import { Badge, Button, PageHeader, ProgressBar, Switch } from '../components/ui'
import { DevicePicker, GradePicker, LanguagePicker, SchoolTypePicker } from '../components/profile/ProfileFields'
import { AccentPicker, BackgroundField, MotionPicker, ThemeCards } from '../components/design/DesignFields'
import { DndTip } from '../components/study/DndTip'
import { getDifficulty, profileSummary } from '../lib/difficulty'
import { CHAT_TONES, schoolLabel } from '../lib/settings'
import { detectDevice } from '../lib/device'
import { BackupPanel } from '../components/BackupPanel'

export default function SettingsPage() {
  const { settings, updateProfile, updateDesign, setChatTone, setMotion, setStudyMode, restartOnboarding } =
    useStore()
  const { profile, design, chatTone, motion, studyMode, stats } = settings
  const difficulty = getDifficulty(profile, stats)
  const accuracy = stats.answered ? Math.round((stats.correct / stats.answered) * 100) : null
  const device = detectDevice()

  const toggleLanguage = (code: string) => {
    updateProfile({
      languages: profile.languages.includes(code)
        ? profile.languages.filter((value) => value !== code)
        : [...profile.languages, code],
    })
  }

  return (
    <div>
      <PageHeader
        eyebrow="Einstellungen"
        title="Alles auf dich abgestimmt."
        description="Profil, Design, Lerncoach, Daten und Fokus-Modus – jederzeit anpassbar."
      />

      <div className="space-y-4">
        <section className="card p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-accent-soft text-accent">
              <GraduationCap className="size-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-ink">Profil &amp; Niveau</h2>
              <p className="text-xs text-muted">Bestimmt Startvokabeln, Hinweise und Abfragerichtung.</p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="label" htmlFor="profile-name">
                Dein Name
              </label>
              <input
                id="profile-name"
                className="field"
                placeholder="z. B. Lena"
                maxLength={30}
                value={profile.name}
                onChange={(event) => updateProfile({ name: event.target.value })}
              />
              <p className="mt-1.5 text-[12px] text-muted">So wirst du auf der Startseite begrüßt.</p>
            </div>
            <DevicePicker
              value={profile.device}
              onChange={(value) => updateProfile({ device: value })}
              detected={device.kind}
            />
            <GradePicker value={profile.grade} onChange={(grade) => updateProfile({ grade })} />
            <SchoolTypePicker
              value={profile.schoolType}
              onChange={(schoolType) => updateProfile({ schoolType })}
            />

            <div className="rounded-xl border border-line bg-surface-2 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[12px] font-bold uppercase tracking-wide text-subtle">Dein Niveau</span>
                  <Badge tone="indigo">{difficulty.label}</Badge>
                </div>
                <span className="text-[12px] text-muted">
                  {profileSummary(profile)}
                  {accuracy !== null ? ` · ${accuracy}% richtig` : ''}
                </span>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-muted">{difficulty.description}</p>
              <ProgressBar value={((difficulty.score - 2) / 13) * 100} className="mt-3" />
              <p className="mt-2 text-[12px] text-subtle">
                Das Niveau reagiert auf Klassenstufe, Schulform und deine letzten Antworten.
              </p>
            </div>

            <LanguagePicker selected={profile.languages} onToggle={toggleLanguage} />

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <p className="text-[12px] text-muted">Onboarding erneut ansehen – deine Listen bleiben erhalten.</p>
              <Button size="sm" variant="secondary" onClick={restartOnboarding}>
                <RotateCcw className="size-4" />
                Onboarding erneut öffnen
              </Button>
            </div>
          </div>
        </section>

        <section className="card p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-accent-soft text-accent">
              <Palette className="size-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-ink">Design</h2>
              <p className="text-xs text-muted">Hell, dunkel oder dein eigenes Foto-Design.</p>
            </div>
          </div>
          <div className="space-y-5">
            <ThemeCards value={design.theme} onChange={(theme) => updateDesign({ theme })} />
            <AccentPicker value={design.accent} onChange={(accent) => updateDesign({ accent })} />
            <MotionPicker value={motion} onChange={setMotion} />
            <BackgroundField
              value={design.backgroundImage}
              onChange={(backgroundImage) =>
                updateDesign({
                  backgroundImage,
                  ...(backgroundImage ? { theme: 'custom' as const } : {}),
                })
              }
            />
          </div>
        </section>

        <section className="card p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-accent-soft text-accent">
              <MessageCircle className="size-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-ink">KI-Lerncoach</h2>
              <p className="text-xs text-muted">
                Ton und Tiefe passen sich an {schoolLabel(profile.schoolType)} und Klasse {profile.grade} an.
              </p>
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {CHAT_TONES.map((tone) => {
              const active = chatTone === tone.value
              return (
                <button
                  key={tone.value}
                  onClick={() => setChatTone(tone.value)}
                  aria-pressed={active}
                  className={`rounded-xl border p-3 text-left transition ${
                    active ? 'border-accent/40 bg-accent-soft' : 'border-line hover:bg-surface-2'
                  }`}
                >
                  <span className={`flex items-center gap-1.5 text-[13px] font-bold ${active ? 'text-accent' : 'text-ink'}`}>
                    <Sparkles className="size-3.5" />
                    {tone.label}
                  </span>
                  <span className="mt-0.5 block text-[12px] text-muted">{tone.hint}</span>
                </button>
              )
            })}
          </div>
        </section>

        <section className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-xl bg-accent-soft text-accent">
                <BellOff className="size-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-ink">Study-Modus</h2>
                <p className="text-xs text-muted">
                  Fokussierte Lernumgebung ohne Ablenkung – mit Hinweis zu „Nicht stören“.
                </p>
              </div>
            </div>
            <Switch checked={studyMode} onChange={setStudyMode} label="Study-Modus" />
          </div>

          <div className="mt-4">
            {studyMode ? (
              <DndTip device={device} />
            ) : (
              <div className="flex items-center gap-2 rounded-xl bg-surface-2 px-3.5 py-3 text-[12px] text-muted">
                <Wand2 className="size-3.5 text-accent" />
                Aktiviert blendet die Navigation beim Lernen aus und zeigt eine Fokus-Ansicht.
              </div>
            )}
          </div>
        </section>

        <section className="card p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-accent-soft text-accent">
              <HardDrive className="size-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-ink">Daten &amp; Backup</h2>
              <p className="text-xs text-muted">
                Listen und Lernstand als JSON sichern oder wiederherstellen.
              </p>
            </div>
          </div>
          <BackupPanel />
        </section>

        <p className="px-1 text-[12px] leading-relaxed text-subtle">
          Alle Angaben, Listen und Designs liegen lokal im Browser. Es gibt kein Konto und keine Cloud –
          damit bleiben deine Daten auf diesem Gerät.
        </p>
      </div>
    </div>
  )
}
