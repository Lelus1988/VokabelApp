import { useState } from 'react'
import { Check, CheckCircle2, Eye, EyeOff, Printer, X } from 'lucide-react'
import { useStore } from '../../store'
import { getLanguage } from '../../lib/languages'
import type { WordList } from '../../types'
import { Badge, Button } from '../ui'

export function WordSheet({ lists, onExit }: { lists: WordList[]; onExit: () => void }) {
  const { progress, setKnown } = useStore()
  const [hideKnown, setHideKnown] = useState(false)

  const total = lists.reduce((sum, list) => sum + list.words.length, 0)
  const known = lists.reduce(
    (sum, list) => sum + list.words.filter((word) => progress[word.id]?.known).length,
    0,
  )

  return (
    <div>
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight">Lernzettel</h2>
          <p className="text-sm text-muted">
            {total} Vokabeln · {known} gelernt · tippe auf den Status, um zu markieren
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => setHideKnown((value) => !value)}>
            {hideKnown ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
            {hideKnown ? 'Alle anzeigen' : 'Gelernte ausblenden'}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => window.print()}>
            <Printer className="size-4" />
            Drucken
          </Button>
          <Button size="sm" variant="ghost" onClick={onExit}>
            <X className="size-4" />
            Beenden
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {lists.map((list) => {
          const words = hideKnown ? list.words.filter((word) => !progress[word.id]?.known) : list.words
          const listKnown = list.words.filter((word) => progress[word.id]?.known).length

          return (
            <section key={list.id} className="card print-plain overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-2 px-4 py-3 sm:px-5">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-ink">{list.name}</h3>
                  <p className="text-xs text-muted">
                    {getLanguage(list.sourceLang).flag} {getLanguage(list.sourceLang).name} →{' '}
                    {getLanguage(list.targetLang).flag} {getLanguage(list.targetLang).name}
                  </p>
                </div>
                <Badge tone={listKnown === list.words.length ? 'emerald' : 'slate'}>
                  {listKnown}/{list.words.length} gelernt
                </Badge>
              </div>

              {words.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-subtle">
                  Alle Vokabeln dieser Liste sind bereits gelernt.
                </p>
              ) : (
                <>
                  <div className="hidden grid-cols-[1.2fr_1.2fr_0.8fr_auto] gap-3 border-b border-line px-5 py-2 text-[11px] font-bold uppercase tracking-wide text-subtle sm:grid">
                    <span>{getLanguage(list.sourceLang).name}</span>
                    <span>{getLanguage(list.targetLang).name}</span>
                    <span>Notiz</span>
                    <span className="w-8" />
                  </div>
                  <ul className="divide-y divide-line">
                    {words.map((word) => {
                      const isKnown = Boolean(progress[word.id]?.known)
                      return (
                        <li
                          key={word.id}
                          className={`grid gap-1 px-4 py-3 transition sm:grid-cols-[1.2fr_1.2fr_0.8fr_auto] sm:items-center sm:gap-3 sm:px-5 ${
                            isKnown ? 'bg-ok-soft' : ''
                          }`}
                        >
                          <span className={`text-sm font-semibold ${isKnown ? 'text-subtle' : 'text-ink'}`}>
                            {word.term || '—'}
                          </span>
                          <span className={`text-sm ${isKnown ? 'text-subtle' : 'text-ink'}`}>
                            {word.translation || '—'}
                          </span>
                          <span className="text-xs text-subtle">{word.note || ''}</span>
                          <button
                            onClick={() => setKnown(word.id, !isKnown)}
                            aria-pressed={isKnown}
                            aria-label={`${word.term} als ${isKnown ? 'offen' : 'gelernt'} markieren`}
                            className={`inline-flex h-8 w-fit items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-bold transition ${
                              isKnown
                                ? 'bg-ok-soft text-ok-ink'
                                : 'bg-surface-2 text-muted hover:bg-surface-3'
                            }`}
                          >
                            {isKnown ? <CheckCircle2 className="size-3.5" /> : <Check className="size-3.5" />}
                            {isKnown ? 'Gelernt' : 'Offen'}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
