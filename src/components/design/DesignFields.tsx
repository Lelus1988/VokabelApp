import { useRef, useState, type ReactNode } from 'react'
import { ImagePlus, Moon, Sun, Trash2, Wand2 } from 'lucide-react'
import { ACCENTS } from '../../lib/theme'
import { readImageAsDataUrl } from '../../lib/image'
import { MOTION_OPTIONS } from '../../lib/settings'
import type { AccentKey, MotionLevel, ThemeMode } from '../../types'

const THEMES: Array<{ value: ThemeMode; label: string; hint: string; icon: ReactNode }> = [
  { value: 'light', label: 'Hell', hint: 'Klar und freundlich', icon: <Sun className="size-4" /> },
  { value: 'dark', label: 'Dunkel', hint: 'Ruhig für abends', icon: <Moon className="size-4" /> },
  { value: 'custom', label: 'Eigenes', hint: 'Foto + Lieblingsfarbe', icon: <Wand2 className="size-4" /> },
]

function ThemePreview({ mode }: { mode: ThemeMode }) {
  const shell =
    mode === 'dark'
      ? 'bg-[#211a15] border-[#3a2b22]'
      : mode === 'custom'
        ? 'border-white/70 bg-linear-to-br from-[#fffaf3]/95 to-[#ffe2c8]/85'
        : 'bg-[#fffaf3] border-[#ead9c6]'
  const line = mode === 'dark' ? 'bg-[#3a2b22]' : 'bg-[#ead9c6]'
  const panel = mode === 'dark' ? 'bg-[#2b211a]' : 'bg-[#f3e7d7]'

  return (
    <span className={`mb-2 flex h-16 w-full flex-col gap-1.5 rounded-lg border p-2 ${shell}`}>
      <span className="flex items-center gap-1">
        <span className="size-2 rounded-full bg-accent" />
        <span className={`h-1.5 w-8 rounded-full ${line}`} />
      </span>
      <span className="flex flex-1 gap-1.5">
        <span className={`h-full w-1/3 rounded-md ${panel}`} />
        <span className="flex flex-1 flex-col gap-1">
          <span className={`h-1.5 w-2/3 rounded-full ${line}`} />
          <span className={`h-1.5 w-1/2 rounded-full ${line}`} />
          <span className="mt-auto h-3 w-8 rounded-full bg-accent" />
        </span>
      </span>
    </span>
  )
}

export function ThemeCards({ value, onChange }: { value: ThemeMode; onChange: (theme: ThemeMode) => void }) {
  return (
    <div>
      <span className="label">Erscheinungsbild</span>
      <div className="grid gap-2 sm:grid-cols-3">
        {THEMES.map((theme) => {
          const active = value === theme.value
          return (
            <button
              key={theme.value}
              type="button"
              onClick={() => onChange(theme.value)}
              aria-pressed={active}
              className={`rounded-xl border p-2.5 text-left transition ${
                active ? 'border-accent/45 ring-2 ring-accent/20' : 'border-line hover:border-accent/30'
              }`}
            >
              <ThemePreview mode={theme.value} />
              <span className="flex items-center gap-1.5 text-[13px] font-bold text-ink">
                {theme.icon}
                {theme.label}
              </span>
              <span className="mt-0.5 block text-[12px] text-muted">{theme.hint}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function MotionPicker({
  value,
  onChange,
}: {
  value: MotionLevel
  onChange: (motion: MotionLevel) => void
}) {
  return (
    <div>
      <span className="label">Animationen</span>
      <div className="grid gap-2 sm:grid-cols-3">
        {MOTION_OPTIONS.map((option) => {
          const active = value === option.value
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={active}
              className={`rounded-xl border p-3 text-left transition ${
                active
                  ? 'border-accent/45 bg-accent-soft ring-2 ring-accent/10'
                  : 'border-line hover:border-accent/30 hover:bg-surface-2'
              }`}
            >
              <span className={`block text-[13px] font-bold ${active ? 'text-accent' : 'text-ink'}`}>
                {option.label}
              </span>
              <span className="mt-0.5 block text-[12px] leading-relaxed text-muted">{option.hint}</span>
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-[12px] text-subtle">
        Gilt für Seitenwechsel, Listen und Buttons. Jede Stufe läuft ruhig und langsam – die Wahl bestimmt nur,
        wie viel sich bewegt.
      </p>
    </div>
  )
}

export function AccentPicker({ value, onChange }: { value: AccentKey; onChange: (accent: AccentKey) => void }) {
  return (
    <div>
      <span className="label">Akzentfarbe</span>
      <div className="flex flex-wrap gap-2.5">
        {(Object.keys(ACCENTS) as AccentKey[]).map((key) => {
          const palette = ACCENTS[key]
          const active = value === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              aria-label={palette.label}
              aria-pressed={active}
              title={palette.label}
              className={`grid size-9 place-items-center rounded-full ring-offset-2 transition ring-offset-canvas ${
                active ? 'ring-2 ring-ink/40' : 'hover:scale-105'
              }`}
              style={{ backgroundColor: palette.swatch }}
            >
              {active && <span className="size-2.5 rounded-full bg-white shadow" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function BackgroundField({
  value,
  onChange,
}: {
  value: string | null
  onChange: (image: string | null) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const upload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Bitte wähle eine Bilddatei.')
      return
    }
    setBusy(true)
    setError('')
    try {
      onChange(await readImageAsDataUrl(file))
    } catch {
      setError('Das Bild konnte nicht gelesen werden. Versuche es mit einer anderen Datei.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <span className="label">Hintergrundfoto (optional)</span>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative h-24 w-full overflow-hidden rounded-xl border border-line bg-surface-2 sm:w-40">
          {value ? (
            <img src={value} alt="Gewählter Hintergrund" className="size-full object-cover" />
          ) : (
            <div className="grid size-full place-items-center text-subtle">
              <ImagePlus className="size-5" />
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-surface-2 px-3 text-[13px] font-semibold text-ink transition hover:bg-surface-3 disabled:opacity-60"
          >
            <ImagePlus className="size-4" />
            {busy ? 'Wird geladen …' : value ? 'Foto ersetzen' : 'Foto hochladen'}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-[13px] font-semibold text-danger-ink transition hover:bg-danger-soft"
            >
              <Trash2 className="size-4" />
              Entfernen
            </button>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void upload(file)
            event.target.value = ''
          }}
        />
      </div>
      <p className="mt-2 text-[12px] leading-relaxed text-subtle">
        Das Foto wird verkleinert und nur lokal auf diesem Gerät gespeichert. Am besten wirkt es mit dem
        Design „Eigenes“.
      </p>
      {error && <p className="mt-1.5 text-[12px] font-medium text-danger-ink">{error}</p>}
    </div>
  )
}
