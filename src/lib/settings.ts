import { ACCENTS } from './theme'
import type {
  AccentKey,
  AppSettings,
  ChatTone,
  DeviceChoice,
  MotionLevel,
  SchoolType,
  StudyStats,
} from '../types'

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

export const DEVICE_OPTIONS: Array<{ value: DeviceChoice; label: string; hint: string }> = [
  { value: 'auto', label: 'Automatisch', hint: 'Erkennt dein Gerät selbst' },
  { value: 'handy', label: 'Handy', hint: 'Kompakt für unterwegs' },
  { value: 'tablet', label: 'Tablet', hint: 'Mehr Platz für Listen' },
  { value: 'pc', label: 'Computer', hint: 'Große Schrift am Bildschirm' },
]

export const MOTION_OPTIONS: Array<{ value: MotionLevel; label: string; hint: string }> = [
  { value: 'wenige', label: 'Wenige', hint: 'Kaum Bewegung – nur sanfte Blenden' },
  { value: 'mittel', label: 'Mittel', hint: 'Ruhig und fließend – der Standard' },
  { value: 'viele', label: 'Viele', hint: 'Mehr Bewegung, aber genauso entspannt' },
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
      name: '',
      device: 'auto',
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
    motion: 'mittel',
    studyMode: false,
    stats: emptyStats(),
  }
}

const DEVICES: DeviceChoice[] = ['auto', 'handy', 'tablet', 'pc']
const THEMES = ['light', 'dark', 'custom'] as const
const TONES: ChatTone[] = CHAT_TONES.map((item) => item.value)
const SCHOOLS: SchoolType[] = SCHOOL_TYPES.map((item) => item.value)
const MOTIONS: MotionLevel[] = MOTION_OPTIONS.map((item) => item.value)

function pick<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback
}

function shortText(value: unknown, fallback: string, max = 40): string {
  return typeof value === 'string' ? value.slice(0, max) : fallback
}

function count(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : fallback
}

/**
 * Merges stored settings with defaults so older saves keep working. Every value
 * is validated, so a hand-edited or corrupted save cannot crash the app or leak
 * arbitrary content into the UI.
 */
export function mergeSettings(input: unknown): AppSettings {
  const base = defaultSettings()
  if (!input || typeof input !== 'object') return base

  const raw = input as Partial<AppSettings>
  const profile: Partial<AppSettings['profile']> =
    raw.profile && typeof raw.profile === 'object' ? raw.profile : {}
  const design: Partial<AppSettings['design']> =
    raw.design && typeof raw.design === 'object' ? raw.design : {}
  const stats: Partial<StudyStats> = raw.stats && typeof raw.stats === 'object' ? raw.stats : {}

  const daily: StudyStats['daily'] = {}
  if (stats.daily && typeof stats.daily === 'object') {
    for (const [day, entry] of Object.entries(stats.daily)) {
      if (!entry || typeof entry !== 'object') continue
      daily[day.slice(0, 10)] = {
        answered: count((entry as { answered?: unknown }).answered),
        correct: count((entry as { correct?: unknown }).correct),
      }
    }
  }

  const grade = profile.grade
  const gradeValue =
    typeof grade === 'number' && Number.isInteger(grade) && grade >= 5 && grade <= 13
      ? grade
      : base.profile.grade

  return {
    profile: {
      ...base.profile,
      onboarded: profile.onboarded === true,
      name: shortText(profile.name, base.profile.name, 30),
      device: pick(profile.device, DEVICES, base.profile.device),
      grade: gradeValue,
      schoolType: pick(profile.schoolType, SCHOOLS, base.profile.schoolType),
      languages: Array.isArray(profile.languages)
        ? profile.languages.filter((code): code is string => typeof code === 'string').slice(0, 12)
        : base.profile.languages,
    },
    design: {
      ...base.design,
      theme: pick(design.theme, THEMES, base.design.theme),
      accent: pick(design.accent, Object.keys(ACCENTS) as AccentKey[], base.design.accent),
      backgroundImage:
        typeof design.backgroundImage === 'string' && design.backgroundImage.startsWith('data:image/')
          ? design.backgroundImage
          : null,
    },
    chatTone: pick(raw.chatTone, TONES, base.chatTone),
    motion: pick(raw.motion, MOTIONS, base.motion),
    studyMode: raw.studyMode === true,
    stats: { answered: count(stats.answered), correct: count(stats.correct), daily },
  }
}
