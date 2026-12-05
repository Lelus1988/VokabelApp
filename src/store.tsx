import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { uid } from './lib/id'
import { buildStarterLists } from './lib/starterContent'
import { flushDatabase, queueDatabaseWrite, readDatabase } from './lib/db'
import { loadState, saveState, type PersistedState } from './lib/storage'
import { localDayKey } from './lib/stats'
import type {
  AppSettings,
  ChatTone,
  DesignSettings,
  DeviceChoice,
  MotionLevel,
  ParsedPair,
  ProgressMap,
  SchoolType,
  Word,
  WordList,
} from './types'

interface NewListInput {
  name: string
  sourceLang: string
  targetLang: string
  words?: ParsedPair[]
}

interface OnboardingInput {
  name: string
  device: DeviceChoice
  grade: number
  schoolType: SchoolType
  languages: string[]
  design?: Partial<DesignSettings>
  tone?: ChatTone
}

interface StoreValue {
  lists: WordList[]
  progress: ProgressMap
  settings: AppSettings
  createList: (input: NewListInput) => WordList
  updateList: (id: string, patch: Partial<Pick<WordList, 'name' | 'sourceLang' | 'targetLang'>>) => void
  deleteList: (id: string) => void
  /** Returns how many pairs were actually added (duplicates are skipped). */
  addWords: (listId: string, pairs: ParsedPair[]) => number
  /** Returns the id of the new empty word so the editor can focus it. */
  addBlankWord: (listId: string) => string
  updateWord: (listId: string, wordId: string, patch: Partial<Omit<Word, 'id'>>) => void
  deleteWord: (listId: string, wordId: string) => void
  setKnown: (wordId: string, known: boolean) => void
  /** Grades one answer: moves the word in the Leitner boxes and records the day. */
  answerWord: (wordId: string, correct: boolean) => void
  updateProfile: (patch: Partial<AppSettings['profile']>) => void
  updateDesign: (patch: Partial<DesignSettings>) => void
  setChatTone: (tone: ChatTone) => void
  setMotion: (level: MotionLevel) => void
  setStudyMode: (active: boolean) => void
  recordAnswer: (correct: boolean) => void
  importData: (data: { lists: WordList[]; progress: ProgressMap }) => void
  completeOnboarding: (input: OnboardingInput) => void
  restartOnboarding: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

function toWord(pair: ParsedPair): Word | null {
  const term = pair.term.trim()
  const translation = pair.translation.trim()
  if (!term || !translation) return null
  return { id: uid('word'), term, translation, note: pair.note?.trim() || undefined }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(loadState)
  const [state, setState] = useState<PersistedState>(initial.state)

  // The database is authoritative. If it holds a newer snapshot than the boot
  // cache (for example after the browser cleared localStorage), restore it.
  useEffect(() => {
    let cancelled = false
    void readDatabase().then((snapshot) => {
      if (cancelled || !snapshot || snapshot.savedAt <= initial.savedAt) return
      setState(snapshot.state)
    })
    return () => {
      cancelled = true
    }
  }, [initial.savedAt])

  // Every change lands in the database and refreshes the fast boot cache.
  useEffect(() => {
    saveState(state)
    queueDatabaseWrite(state)
  }, [state])

  // Never lose the last edit when the tab is closed or hidden.
  useEffect(() => {
    const flush = () => flushDatabase()
    window.addEventListener('pagehide', flush)
    window.addEventListener('visibilitychange', flush)
    return () => {
      window.removeEventListener('pagehide', flush)
      window.removeEventListener('visibilitychange', flush)
    }
  }, [])

  const patchSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((current) => ({ ...current, settings: { ...current.settings, ...patch } }))
  }, [])

  const createList = useCallback((input: NewListInput) => {
    const list: WordList = {
      id: uid('list'),
      name: input.name.trim() || 'Neue Liste',
      sourceLang: input.sourceLang,
      targetLang: input.targetLang,
      words: (input.words ?? []).map(toWord).filter((word): word is Word => word !== null),
    }
    setState((current) => ({ ...current, lists: [list, ...current.lists] }))
    return list
  }, [])

  const updateList = useCallback<StoreValue['updateList']>((id, patch) => {
    setState((current) => ({
      ...current,
      lists: current.lists.map((list) => (list.id === id ? { ...list, ...patch } : list)),
    }))
  }, [])

  const deleteList = useCallback((id: string) => {
    setState((current) => {
      const list = current.lists.find((item) => item.id === id)
      if (!list) return current
      const progress = { ...current.progress }
      for (const word of list.words) delete progress[word.id]
      return { ...current, lists: current.lists.filter((item) => item.id !== id), progress }
    })
  }, [])

  const addWords = useCallback<StoreValue['addWords']>(
    (listId, pairs) => {
      const list = state.lists.find((item) => item.id === listId)
      if (!list) return 0

      const existing = new Set(list.words.map((word) => word.term.toLocaleLowerCase()))
      const words: Word[] = []
      for (const pair of pairs) {
        const word = toWord(pair)
        if (!word) continue
        const key = word.term.toLocaleLowerCase()
        if (existing.has(key)) continue
        existing.add(key)
        words.push(word)
      }
      if (!words.length) return 0

      setState((current) => ({
        ...current,
        lists: current.lists.map((item) =>
          item.id === listId ? { ...item, words: [...item.words, ...words] } : item,
        ),
      }))
      return words.length
    },
    [state.lists],
  )

  const addBlankWord = useCallback((listId: string) => {
    const word: Word = { id: uid('word'), term: '', translation: '' }
    setState((current) => ({
      ...current,
      lists: current.lists.map((list) =>
        list.id === listId ? { ...list, words: [...list.words, word] } : list,
      ),
    }))
    return word.id
  }, [])

  const updateWord = useCallback<StoreValue['updateWord']>((listId, wordId, patch) => {
    setState((current) => ({
      ...current,
      lists: current.lists.map((list) =>
        list.id === listId
          ? { ...list, words: list.words.map((word) => (word.id === wordId ? { ...word, ...patch } : word)) }
          : list,
      ),
    }))
  }, [])

  const deleteWord = useCallback((listId: string, wordId: string) => {
    setState((current) => {
      const progress = { ...current.progress }
      delete progress[wordId]
      return {
        ...current,
        progress,
        lists: current.lists.map((list) =>
          list.id === listId ? { ...list, words: list.words.filter((word) => word.id !== wordId) } : list,
        ),
      }
    })
  }, [])

  const setKnown = useCallback((wordId: string, known: boolean) => {
    setState((current) => {
      const previous = current.progress[wordId]
      return {
        ...current,
        progress: {
          ...current.progress,
          [wordId]: { ...previous, known, box: known ? 6 : 1 },
        },
      }
    })
  }, [])

  const answerWord = useCallback((wordId: string, correct: boolean) => {
    setState((current) => {
      const previous = current.progress[wordId]
      const previousBox =
        typeof previous?.box === 'number' ? previous.box : previous?.known ? 6 : 1
      const box = correct ? Math.min(6, previousBox + 1) : 1
      const day = localDayKey()
      const today = current.settings.stats.daily[day]

      return {
        ...current,
        progress: {
          ...current.progress,
          [wordId]: {
            known: correct,
            box,
            correct: (previous?.correct ?? 0) + (correct ? 1 : 0),
            wrong: (previous?.wrong ?? 0) + (correct ? 0 : 1),
          },
        },
        settings: {
          ...current.settings,
          stats: {
            answered: current.settings.stats.answered + 1,
            correct: current.settings.stats.correct + (correct ? 1 : 0),
            daily: {
              ...current.settings.stats.daily,
              [day]: {
                answered: (today?.answered ?? 0) + 1,
                correct: (today?.correct ?? 0) + (correct ? 1 : 0),
              },
            },
          },
        },
      }
    })
  }, [])

  const updateProfile = useCallback<StoreValue['updateProfile']>((patch) => {
    setState((current) => ({
      ...current,
      settings: {
        ...current.settings,
        profile: { ...current.settings.profile, ...patch },
      },
    }))
  }, [])

  const updateDesign = useCallback<StoreValue['updateDesign']>((patch) => {
    setState((current) => ({
      ...current,
      settings: { ...current.settings, design: { ...current.settings.design, ...patch } },
    }))
  }, [])

  const setChatTone = useCallback(
    (chatTone: ChatTone) => patchSettings({ chatTone }),
    [patchSettings],
  )

  const setMotion = useCallback(
    (motion: MotionLevel) => patchSettings({ motion }),
    [patchSettings],
  )

  const setStudyMode = useCallback(
    (studyMode: boolean) => patchSettings({ studyMode }),
    [patchSettings],
  )

  const recordAnswer = useCallback((correct: boolean) => {
    setState((current) => {
      const day = localDayKey()
      const today = current.settings.stats.daily[day]
      return {
        ...current,
        settings: {
          ...current.settings,
          stats: {
            answered: current.settings.stats.answered + 1,
            correct: current.settings.stats.correct + (correct ? 1 : 0),
            daily: {
              ...current.settings.stats.daily,
              [day]: {
                answered: (today?.answered ?? 0) + 1,
                correct: (today?.correct ?? 0) + (correct ? 1 : 0),
              },
            },
          },
        },
      }
    })
  }, [])

  const importData = useCallback<StoreValue['importData']>((data) => {
    setState((current) => ({ ...current, lists: data.lists, progress: data.progress }))
  }, [])

  const completeOnboarding = useCallback((input: OnboardingInput) => {
    setState((current) => {
      const settings: AppSettings = {
        ...current.settings,
        profile: {
          onboarded: true,
          name: input.name.trim(),
          device: input.device,
          grade: input.grade,
          schoolType: input.schoolType,
          languages: input.languages,
        },
        design: { ...current.settings.design, ...(input.design ?? {}) },
        chatTone: input.tone ?? current.settings.chatTone,
      }

      // Add starter vocabulary for every chosen language that has no list yet.
      const existing = new Set(current.lists.map((list) => list.sourceLang))
      const missing = input.languages.filter((code) => !existing.has(code))
      const starters = missing.length
        ? buildStarterLists({
            grade: input.grade,
            schoolType: input.schoolType,
            languages: missing,
          })
        : []

      return {
        ...current,
        settings,
        lists: [...starters, ...current.lists],
      }
    })
  }, [])

  const restartOnboarding = useCallback(() => {
    setState((current) => ({
      ...current,
      settings: {
        ...current.settings,
        profile: {
          ...current.settings.profile,
          onboarded: false,
        },
      },
    }))
  }, [])

  const value = useMemo<StoreValue>(
    () => ({
      lists: state.lists,
      progress: state.progress,
      settings: state.settings,
      createList,
      updateList,
      deleteList,
      addWords,
      addBlankWord,
      updateWord,
      deleteWord,
      setKnown,
      answerWord,
      updateProfile,
      updateDesign,
      setChatTone,
      setMotion,
      setStudyMode,
      recordAnswer,
      importData,
      completeOnboarding,
      restartOnboarding,
    }),
    [
      state,
      createList,
      updateList,
      deleteList,
      addWords,
      addBlankWord,
      updateWord,
      deleteWord,
      setKnown,
      answerWord,
      updateProfile,
      updateDesign,
      setChatTone,
      setMotion,
      setStudyMode,
      recordAnswer,
      importData,
      completeOnboarding,
      restartOnboarding,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const store = useContext(StoreContext)
  if (!store) throw new Error('useStore must be used inside StoreProvider')
  return store
}

