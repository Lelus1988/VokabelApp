import { shuffle } from './id'
import type { Direction, DirectionMode, ProgressMap, SessionCard, Word, WordList } from '../types'

interface SessionOptions {
  onlyUnlearned?: boolean
  progress?: ProgressMap
}

function eligibleWords(
  lists: WordList[],
  { onlyUnlearned, progress }: SessionOptions,
): Array<{ list: WordList; word: Word }> {
  return lists.flatMap((list) =>
    list.words
      .filter((word) => word.term.trim() && word.translation.trim())
      .filter((word) => !onlyUnlearned || !progress?.[word.id]?.known)
      .map((word) => ({ list, word })),
  )
}

export function countSession(lists: WordList[], options: SessionOptions = {}): number {
  return eligibleWords(lists, options).length
}

export function buildSession(
  lists: WordList[],
  directionMode: DirectionMode,
  options: SessionOptions = {},
): SessionCard[] {
  return shuffle(
    eligibleWords(lists, options).map(({ list, word }) => {
      const direction: Direction =
        directionMode === 'mixed' ? (Math.random() < 0.5 ? 'forward' : 'backward') : directionMode
      return {
        word,
        listId: list.id,
        listName: list.name,
        direction,
        promptLang: direction === 'forward' ? list.sourceLang : list.targetLang,
        answerLang: direction === 'forward' ? list.targetLang : list.sourceLang,
      }
    }),
  )
}

export function promptOf(card: SessionCard): string {
  return card.direction === 'forward' ? card.word.term : card.word.translation
}

export function answerOf(card: SessionCard): string {
  return card.direction === 'forward' ? card.word.translation : card.word.term
}

export function listMastery(list: WordList, progress: ProgressMap) {
  if (!list.words.length) return { known: 0, total: 0, percent: 0 }
  const known = list.words.filter((word) => progress[word.id]?.known).length
  return { known, total: list.words.length, percent: Math.round((known / list.words.length) * 100) }
}
