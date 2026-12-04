import { schoolLabel } from './settings'
import type { DirectionMode, Profile, SchoolType, StudyStats } from '../types'

export type Level = 'leicht' | 'mittel' | 'anspruchsvoll'

export interface Difficulty {
  level: Level
  label: string
  grade: number
  schoolType: SchoolType
  /** 0–20 scale derived from grade, school form and recent accuracy. */
  score: number
  defaultDirection: DirectionMode
  autoHint: boolean
  offerHint: boolean
  allowTypos: boolean
  requeueMistakes: boolean
  depth: 'einfach' | 'solide' | 'tief'
  description: string
  accuracy: number | null
}

const SCHOOL_OFFSET: Record<SchoolType, number> = {
  hauptschule: -2,
  realschule: -1,
  gesamtschule: 0,
  gymnasium: 1,
}

type Preset = Pick<
  Difficulty,
  'defaultDirection' | 'autoHint' | 'offerHint' | 'allowTypos' | 'requeueMistakes' | 'depth'
>

const PRESETS: Record<Level, Preset> = {
  leicht: {
    defaultDirection: 'forward',
    autoHint: true,
    offerHint: true,
    allowTypos: true,
    requeueMistakes: false,
    depth: 'einfach',
  },
  mittel: {
    defaultDirection: 'forward',
    autoHint: false,
    offerHint: true,
    allowTypos: true,
    requeueMistakes: false,
    depth: 'solide',
  },
  anspruchsvoll: {
    defaultDirection: 'mixed',
    autoHint: false,
    offerHint: false,
    allowTypos: false,
    requeueMistakes: true,
    depth: 'tief',
  },
}

const LABELS: Record<Level, string> = {
  leicht: 'Leicht',
  mittel: 'Mittel',
  anspruchsvoll: 'Anspruchsvoll',
}

const DESCRIPTIONS: Record<Level, string> = {
  leicht: 'Kurze, klare Hinweise, eine Abfragerichtung und mehr Tippfehler-Toleranz.',
  mittel: 'Hinweise auf Wunsch, beide Richtungen möglich und normale Abfragen.',
  anspruchsvoll: 'Gemischt abgefragt, ohne Hinweise – Fehler werden wiederholt, bis sie sitzen.',
}

/** Difficulty follows the profile and nudges up or down with recent accuracy. */
export function getDifficulty(profile: Profile, stats: StudyStats): Difficulty {
  const accuracy = stats.answered >= 12 ? stats.correct / stats.answered : null
  let score = profile.grade + SCHOOL_OFFSET[profile.schoolType]
  if (accuracy !== null) {
    if (accuracy >= 0.85) score += 1
    else if (accuracy <= 0.55) score -= 1
  }

  const level: Level = score <= 5 ? 'leicht' : score <= 8 ? 'mittel' : 'anspruchsvoll'

  return {
    ...PRESETS[level],
    level,
    label: LABELS[level],
    grade: profile.grade,
    schoolType: profile.schoolType,
    score,
    description: DESCRIPTIONS[level],
    accuracy,
  }
}

export function profileSummary(profile: Profile): string {
  return `Klasse ${profile.grade} · ${schoolLabel(profile.schoolType)}`
}
