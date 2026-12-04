import { Check } from 'lucide-react'
import { GRADES, SCHOOL_TYPES } from '../../lib/settings'
import { LANGUAGES } from '../../lib/languages'
import type { SchoolType } from '../../types'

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
                <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">{type.hint}</span>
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
      <p className="mt-2 text-[11px] text-subtle">
        Deutsch ist die Zielsprache. Du kannst die Auswahl später jederzeit ändern.
      </p>
    </div>
  )
}
