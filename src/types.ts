export interface Word {
  id: string
  term: string
  translation: string
  /** Optional hint such as word class, gender or example sentence */
  note?: string
}

export interface WordList {
  id: string
  name: string
  sourceLang: string
  targetLang: string
  words: Word[]
}

export interface ProgressEntry {
  known: boolean
  /** Leitner box 1–6. Box 1 is new, box 6 is mastered. */
  box?: number
  correct?: number
  wrong?: number
}

export type ProgressMap = Record<string, ProgressEntry>

export type Direction = 'forward' | 'backward'
export type DirectionMode = 'forward' | 'backward' | 'mixed'
export type StudyMode = 'cards' | 'sheet' | 'quiz' | 'choice'

export interface SessionCard {
  word: Word
  listId: string
  listName: string
  direction: Direction
  promptLang: string
  answerLang: string
}

export interface ParsedPair {
  term: string
  translation: string
  note?: string
}

export type SchoolType = 'hauptschule' | 'realschule' | 'gesamtschule' | 'gymnasium'
export type ThemeMode = 'light' | 'dark' | 'custom'
export type ChatTone = 'freundlich' | 'motivierend' | 'sachlich' | 'locker'
export type AccentKey = 'indigo' | 'violet' | 'emerald' | 'sky' | 'rose' | 'amber'
export type DeviceKind = 'handy' | 'tablet' | 'pc'
export type MotionLevel = 'wenige' | 'mittel' | 'viele'
/** 'auto' follows the detected device; every other value is the learner's own choice. */
export type DeviceChoice = 'auto' | DeviceKind

export interface Profile {
  onboarded: boolean
  /** First name, used for the greeting. */
  name: string
  /** Device profile the layout adapts to. */
  device: DeviceChoice
  grade: number
  schoolType: SchoolType
  /** Language codes the learner wants to study (German is the target language). */
  languages: string[]
}

export interface DesignSettings {
  theme: ThemeMode
  accent: AccentKey
  /** Compressed data URL of the uploaded background photo. */
  backgroundImage: string | null
}

export interface StudyStats {
  answered: number
  correct: number
  /** Answers per local day, keyed as YYYY-MM-DD. */
  daily: Record<string, { answered: number; correct: number }>
}

export interface AppSettings {
  profile: Profile
  design: DesignSettings
  chatTone: ChatTone
  /** How much the interface animates. */
  motion: MotionLevel
  studyMode: boolean
  stats: StudyStats
}
