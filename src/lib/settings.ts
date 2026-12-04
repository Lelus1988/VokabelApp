import type { AppSettings, ChatTone, SchoolType, StudyStats } from '../types'

export const GRADES = [5, 6, 7, 8, 9, 10, 11, 12, 13]

export const SCHOOL_TYPES: Array<{ value: SchoolType; label: string; hint: string }> = [
  { value: 'hauptschule', label: 'Hauptschule', hint: 'Praktisch und Schritt für Schritt' },
  { value: 'realschule', label: 'Realschule', hint: 'Solide Grundlagen mit Alltagsbezug' },
  { value: 'gesamtschule', label: 'Gesamtschule', hint: 'Gemeinsam lernen, alle Abschlüsse' },
  { value: 'gymnasium', label: 'Gymnasium', hint: 'Mehr Tiefe und anspruchsvolle Texte' },
]

export const CHAT_TONES: Array<{ value: ChatTone; label: string; hint: string }> = [
  { value: 'freundlich', label: 'Freundlich', hint: 'Nett und geduldig erklärt' },
  { value: 'motivierend', label: 'Motivierend', hint: 'Baut dich auf und hält dich dran' },
  { value: 'sachlich', label: 'Sachlich', hint: 'Kurz, klar und ohne Schnörkel' },
  { value: 'locker', label: 'Locker', hint: 'Wie eine gute Freundin oder ein Kumpel' },
]

export function schoolLabel(value: SchoolType): string {
  return SCHOOL_TYPES.find((item) => item.value === value)?.label ?? value
}

export function toneLabel(value: ChatTone): string {
  return CHAT_TONES.find((item) => item.value === value)?.label ?? value
}

export function emptyStats(): StudyStats {
  return { answered: 0, correct: 0, daily: {} }
}

export function defaultSettings(): AppSettings {
  return {
    profile: {
      onboarded: false,
      grade: 7,
      schoolType: 'realschule',
      languages: ['en'],
    },
    design: {
      theme: 'light',
      accent: 'amber',
      backgroundImage: null,
    },
    chatTone: 'freundlich',
    studyMode: false,
    stats: emptyStats(),
  }
}

/** Merges stored settings with defaults so older saves keep working. */
export function mergeSettings(input: unknown): AppSettings {
  const base = defaultSettings()
  if (!input || typeof input !== 'object') return base

  const value = input as Partial<AppSettings>
  return {
    profile: { ...base.profile, ...(value.profile ?? {}) },
    design: { ...base.design, ...(value.design ?? {}) },
    chatTone: value.chatTone ?? base.chatTone,
    studyMode: Boolean(value.studyMode),
    stats: {
      ...base.stats,
      ...(value.stats ?? {}),
      daily: { ...base.stats.daily, ...(value.stats?.daily ?? {}) },
    },
  }
}
