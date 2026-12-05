import { mergeSettings } from './settings'
import type { PersistedState } from './storage'

/**
 * Local database for the whole app state.
 *
 * IndexedDB holds the authoritative copy of all lists, vocabulary, learning
 * progress and settings. localStorage stays as a small boot cache so the first
 * paint has the theme, device profile and content without waiting for a
 * transaction.
 */
const DB_NAME = 'vokabula'
const DB_VERSION = 1
const STORE = 'state'
const RECORD = 'current'
const WRITE_DELAY = 300

interface StoredRecord {
  savedAt: number
  lists: PersistedState['lists']
  progress: PersistedState['progress']
  settings: unknown
}

function openDatabase(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null)
      return
    }
    let request: IDBOpenDBRequest
    try {
      request = indexedDB.open(DB_NAME, DB_VERSION)
    } catch {
      resolve(null)
      return
    }
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => resolve(null)
    request.onblocked = () => resolve(null)
  })
}

export interface DatabaseSnapshot {
  state: PersistedState
  savedAt: number
}

/** Reads the newest stored state, or null when the database is empty/unavailable. */
export async function readDatabase(): Promise<DatabaseSnapshot | null> {
  const db = await openDatabase()
  if (!db) return null

  return new Promise((resolve) => {
    try {
      const request = db.transaction(STORE, 'readonly').objectStore(STORE).get(RECORD)
      request.onsuccess = () => {
        const value = request.result as StoredRecord | undefined
        db.close()
        if (!value || typeof value.savedAt !== 'number' || !Array.isArray(value.lists)) {
          resolve(null)
          return
        }
        resolve({
          savedAt: value.savedAt,
          state: {
            lists: value.lists,
            progress: value.progress ?? {},
            settings: mergeSettings(value.settings),
          },
        })
      }
      request.onerror = () => {
        db.close()
        resolve(null)
      }
    } catch {
      db.close()
      resolve(null)
    }
  })
}

let pending: PersistedState | null = null
let timer: number | undefined

async function flush(): Promise<void> {
  const state = pending
  pending = null
  if (!state) return

  const db = await openDatabase()
  if (!db) return

  try {
    const transaction = db.transaction(STORE, 'readwrite')
    const record: StoredRecord = {
      savedAt: Date.now(),
      lists: state.lists,
      progress: state.progress,
      settings: state.settings,
    }
    transaction.objectStore(STORE).put(record, RECORD)
    transaction.oncomplete = () => db.close()
    transaction.onerror = () => db.close()
    transaction.onabort = () => db.close()
  } catch {
    db.close()
  }
}

/** Debounced write – many quick edits (typing a word) become one transaction. */
export function queueDatabaseWrite(state: PersistedState): void {
  pending = state
  if (timer) window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    timer = undefined
    void flush()
  }, WRITE_DELAY)
}

/** Writes immediately, e.g. when the tab is closed while an edit is pending. */
export function flushDatabase(): void {
  if (timer) window.clearTimeout(timer)
  timer = undefined
  void flush()
}
