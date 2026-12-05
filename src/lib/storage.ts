import { mergeSettings } from './settings'
import type { ProgressMap, WordList } from '../types'
import type { AppSettings } from '../types'

const KEY = 'vokabula.state.v1'

export interface PersistedState {
  lists: WordList[]
  progress: ProgressMap
  settings: AppSettings
}

export interface LoadedState {
  state: PersistedState
  /** When the cache was written (0 when empty) – the database wins if newer. */
  savedAt: number
}

function normalize(parsed: Partial<PersistedState>): PersistedState {
  return {
    lists: Array.isArray(parsed.lists) ? parsed.lists : [],
    progress: parsed.progress ?? {},
    settings: mergeSettings(parsed.settings),
  }
}

/**
 * Synchronous read of the boot cache so the first paint already has the theme,
 * device profile and content. The authoritative copy lives in the database
 * (see lib/db.ts); this cache is refreshed after every change.
 */
export function loadState(): LoadedState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState> & { savedAt?: number }
      return {
        state: normalize(parsed),
        savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : 0,
      }
    }
  } catch {
    // Corrupt cache: the database below still holds the real data.
  }
  return { state: normalize({}), savedAt: 0 }
}

/** Writes the boot cache and returns the timestamp of this snapshot. */
export function saveState(state: PersistedState): number {
  const savedAt = Date.now()
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...state, savedAt }))
  } catch {
    // Cache full or unavailable (private mode) – the database still holds the data.
  }
  return savedAt
}
