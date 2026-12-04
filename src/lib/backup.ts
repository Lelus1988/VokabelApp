import type { ProgressMap, WordList } from '../types'

export interface BackupData {
  app: 'vokabula'
  version: 1
  exportedAt: string
  lists: WordList[]
  progress: ProgressMap
}

export function createBackup(lists: WordList[], progress: ProgressMap): BackupData {
  return {
    app: 'vokabula',
    version: 1,
    exportedAt: new Date().toISOString(),
    lists,
    progress,
  }
}

export function downloadBackup(lists: WordList[], progress: ProgressMap): void {
  const data = createBackup(lists, progress)
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `vokabula-backup-${new Date().toLocaleDateString('sv-SE')}.json`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function parseBackup(raw: string): BackupData {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error('Die Datei ist kein gültiges JSON.')
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Der Inhalt der Backup-Datei ist ungültig.')
  }

  const value = parsed as Partial<BackupData>
  if (!Array.isArray(value.lists)) {
    throw new Error('Im Backup fehlen die Vokabellisten.')
  }

  const lists = value.lists
    .filter((list): list is WordList => {
      if (!list || typeof list !== 'object') return false
      const candidate = list as Partial<WordList>
      return (
        typeof candidate.id === 'string' &&
        typeof candidate.name === 'string' &&
        typeof candidate.sourceLang === 'string' &&
        typeof candidate.targetLang === 'string' &&
        Array.isArray(candidate.words)
      )
    })
    .map((list) => ({
      ...list,
      words: list.words.filter(
        (word) =>
          word &&
          typeof word.id === 'string' &&
          typeof word.term === 'string' &&
          typeof word.translation === 'string',
      ),
    }))

  if (!lists.length && value.lists.length > 0) {
    throw new Error('Die Listen im Backup sind nicht lesbar.')
  }

  return {
    app: 'vokabula',
    version: 1,
    exportedAt: typeof value.exportedAt === 'string' ? value.exportedAt : new Date().toISOString(),
    lists,
    progress: value.progress && typeof value.progress === 'object' ? value.progress : {},
  }
}
