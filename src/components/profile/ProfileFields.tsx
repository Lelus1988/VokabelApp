import { Check, Monitor, Smartphone, Tablet, Wand2 } from 'lucide-react'
import { DEVICE_OPTIONS, GRADES, SCHOOL_TYPES } from '../../lib/settings'
import { LANGUAGES } from '../../lib/languages'
import { deviceLabel } from '../../lib/device'
import type { DeviceChoice, DeviceKind, SchoolType } from '../../types'

export function DevicePicker({
  value,
  onChange,
  detected,
}: {
  value: DeviceChoice
  onChange: (value: DeviceChoice) => void
  /** Device the browser reports right now, shown on the automatic option. */
  detected?: DeviceKind
}) {
  return (
    <div>
      <span className="label">Auf welchem Gerät lernst du?</span>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {DEVICE_OPTIONS.map((option) => {
          const active = value === option.value
          const Icon =
            option.value === 'auto'
              ? Wand2
              : option.value === 'handy'
                ? Smartphone
                : option.value === 'tablet'
                  ? Tablet
                  : Monitor
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={active}
              className={`flex flex-col items-start gap-2 rounded-xl border p-3 text-left transition ${
                active
                  ? 'border-accent/40 bg-accent-soft'
                  : 'border-line bg-surface hover:bg-surface-2'
              }`}
            >
              <span
                className={`grid size-8 place-items-center rounded-lg ${
                  active ? 'bg-accent text-on-accent' : 'bg-surface-2 text-muted'
                }`}
              >
                <Icon className="size-4" />
              </span>
              <span className={`text-[13px] font-bold ${active ? 'text-accent' : 'text-ink'}`}>
                {option.label}
              </span>
              <span className="text-[12px] font-semibold leading-snug text-muted">
                {option.value === 'auto' && detected
                  ? `Erkannt: ${deviceLabel(detected)}`
                  : option.hint}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function GradePicker({ value, onChange }: { value: number; onChange: (grade: number) => void }) {
  return (
    <div>
      <span className="label">Klassenstufe</span>
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-9">
        {GRADES.map((grade) => {
          const active = value === grade
          return (
            <button
              key={grade}
              type="button"
              onClick={() => onChange(grade)}
              aria-pressed={active}
              className={`h-11 rounded-xl text-sm font-bold transition ${
                active
                  ? 'bg-accent text-on-accent shadow-sm'
                  : 'bg-surface-2 text-muted hover:bg-surface-3 hover:text-ink'
              }`}
            >
              {grade}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function SchoolTypePicker({
  value,
  onChange,
}: {
  value: SchoolType
  onChange: (value: SchoolType) => void
}) {
  return (
    <div>
      <span className="label">Schulform</span>
      <div className="grid gap-2 sm:grid-cols-2">
        {SCHOOL_TYPES.map((type) => {
          const active = value === type.value
          return (
            <button
              key={type.value}
              type="button"
              onClick={() => onChange(type.value)}
              aria-pressed={active}
              className={`flex items-start justify-between gap-3 rounded-xl border p-3 text-left transition ${
                active
                  ? 'border-accent/40 bg-accent-soft'
                  : 'border-line bg-surface hover:bg-surface-2'
              }`}
            >
              <span>
                <span className={`block text-sm font-semibold ${active ? 'text-accent' : 'text-ink'}`}>
                  {type.label}
                </span>
                <span className="mt-0.5 block text-[12px] leading-relaxed text-muted">{type.hint}</span>
              </span>
              {active && (
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-accent text-on-accent">
                  <Check className="size-3" />
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function LanguagePicker({
  selected,
  onToggle,
}: {
  selected: string[]
  onToggle: (code: string) => void
}) {
  return (
    <div>
      <span className="label">Sprachen, die du lernen möchtest</span>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {LANGUAGES.filter((language) => language.code !== 'de').map((language) => {
          const active = selected.includes(language.code)
          return (
            <button
              key={language.code}
              type="button"
              onClick={() => onToggle(language.code)}
              aria-pressed={active}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition ${
                active
                  ? 'border-accent/40 bg-accent-soft text-accent'
                  : 'border-line bg-surface text-ink hover:bg-surface-2'
              }`}
            >
              <span className="text-base">{language.flag}</span>
              <span className="truncate">{language.name}</span>
              {active && <Check className="ml-auto size-3.5 shrink-0" />}
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-[12px] text-subtle">
        Deutsch ist die Zielsprache. Du kannst die Auswahl später jederzeit ändern.
      </p>
    </div>
  )
}
