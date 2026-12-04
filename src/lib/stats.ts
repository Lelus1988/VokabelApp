import type { ProgressMap, StudyStats, WordList } from '../types'

export const BOX_COUNT = 6

export function boxOf(progress: ProgressMap, wordId: string): number {
  const entry = progress[wordId]
  if (!entry) return 1
  if (typeof entry.box === 'number') return Math.min(BOX_COUNT, Math.max(1, Math.round(entry.box)))
  return entry.known ? BOX_COUNT : 1
}

export function boxCounts(lists: WordList[], progress: ProgressMap): number[] {
  const counts = Array<number>(BOX_COUNT).fill(0)
  for (const list of lists) {
    for (const word of list.words) {
      counts[boxOf(progress, word.id) - 1] += 1
    }
  }
  return counts
}

export function localDayKey(date = new Date()): string {
  return date.toLocaleDateString('sv-SE')
}

export function streakFromStats(stats: StudyStats): number {
  let streak = 0
  const cursor = new Date()
  for (let index = 0; index < 366; index += 1) {
    const key = localDayKey(cursor)
    if ((stats.daily[key]?.answered ?? 0) > 0) {
      streak += 1
      cursor.setDate(cursor.getDate() - 1)
    } else {
      break
    }
  }
  return streak
}

export interface DayActivity {
  key: string
  label: string
  answered: number
  correct: number
}

export function lastSevenDays(stats: StudyStats): DayActivity[] {
  const days: DayActivity[] = []
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date()
    date.setDate(date.getDate() - offset)
    const key = localDayKey(date)
    const entry = stats.daily[key]
    days.push({
      key,
      label: new Intl.DateTimeFormat('de-DE', { weekday: 'short' })
        .format(date)
        .replace('.', '')
        .slice(0, 2),
      answered: entry?.answered ?? 0,
      correct: entry?.correct ?? 0,
    })
  }
  return days
}
