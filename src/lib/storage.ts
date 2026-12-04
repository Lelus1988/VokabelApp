import { mergeSettings } from './settings'
import type { ProgressMap, WordList } from '../types'
import type { AppSettings } from '../types'

const KEY = 'vokabula.state.v1'

export interface PersistedState {
  lists: WordList[]
  progress: ProgressMap
  settings: AppSettings
}

export function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>
      return {
        lists: Array.isArray(parsed.lists) ? parsed.lists : [],
        progress: parsed.progress ?? {},
        settings: mergeSettings(parsed.settings),
      }
    }
  } catch {
    // Corrupt storage: start fresh instead of crashing the app.
  }
  return { lists: [], progress: {}, settings: mergeSettings(undefined) }
}

export function saveState(state: PersistedState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage full or unavailable (private mode) – the session keeps working in memory.
  }
}
