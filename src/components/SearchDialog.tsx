import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, Search } from 'lucide-react'
import { useStore } from '../store'
import { getLanguage } from '../lib/languages'
import { Modal } from './ui'

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lists } = useStore()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (open) setQuery('')
  }, [open])

  const needle = query.trim().toLocaleLowerCase()

  const matchingLists = useMemo(
    () => (needle ? lists.filter((list) => list.name.toLocaleLowerCase().includes(needle)) : lists),
    [lists, needle],
  )

  const matchingWords = useMemo(() => {
    if (!needle) return []
    return lists
      .flatMap((list) => list.words.map((word) => ({ list, word })))
      .filter(
        ({ word }) =>
          word.term.toLocaleLowerCase().includes(needle) ||
          word.translation.toLocaleLowerCase().includes(needle),
      )
      .slice(0, 12)
  }, [lists, needle])

  const openList = (id: string) => {
    onClose()
    navigate(`/liste/${id}`)
  }

  return (
    <Modal
      open={open}
      title="Suchen"
      description="Finde Listen und Vokabeln in deinem Lernstoff."
      onClose={onClose}
    >
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle" />
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="z. B. Lektion 16 oder celer"
          aria-label="Suchbegriff"
          className="field pl-10"
        />
      </div>

      <div className="mt-5 space-y-5">
        <section>
          <p className="mb-2 text-[12px] font-extrabold uppercase tracking-[0.12em] text-subtle">
            {needle ? 'Listen' : 'Deine Listen'}
          </p>
          {matchingLists.length === 0 ? (
            <p className="rounded-2xl bg-surface-2 px-4 py-3 text-sm text-muted">
              Keine Liste gefunden.
            </p>
          ) : (
            <div className="space-y-2">
              {matchingLists.slice(0, 5).map((list) => (
                <button
                  key={list.id}
                  onClick={() => openList(list.id)}
                  className="flex w-full items-center gap-3 rounded-2xl bg-surface-2 px-3.5 py-3 text-left transition hover:bg-surface-3"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface text-accent">
                    <BookOpen className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-ink">{list.name}</span>
                    <span className="block text-[12px] text-muted">
                      {getLanguage(list.sourceLang).flag} {getLanguage(list.sourceLang).name} →{' '}
                      {getLanguage(list.targetLang).name} · {list.words.length} Vokabeln
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        {needle && (
          <section>
            <p className="mb-2 text-[12px] font-extrabold uppercase tracking-[0.12em] text-subtle">
              Vokabeln
            </p>
            {matchingWords.length === 0 ? (
              <p className="rounded-2xl bg-surface-2 px-4 py-3 text-sm text-muted">
                Keine Vokabel gefunden.
              </p>
            ) : (
              <div className="divide-y divide-line rounded-2xl bg-surface-2 px-3.5">
                {matchingWords.map(({ list, word }) => (
                  <button
                    key={word.id}
                    onClick={() => openList(list.id)}
                    className="flex w-full items-center gap-3 py-2.5 text-left"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-ink">{word.term}</span>
                      <span className="block truncate text-[12px] text-muted">
                        {word.translation} · {list.name}
                      </span>
                    </span>
                    <span className="text-sm" aria-hidden>
                      {getLanguage(list.sourceLang).flag}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </Modal>
  )
}
