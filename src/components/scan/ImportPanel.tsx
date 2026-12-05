import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { useStore } from '../../store'
import { getLanguage, LANGUAGES } from '../../lib/languages'
import type { ParsedPair } from '../../types'
import { Button } from '../ui'

interface SuggestedList {
  name: string
  sourceLang: string
  targetLang: string
}

const radioCard = (active: boolean) =>
  `flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
    active ? 'border-accent/40 bg-surface ring-2 ring-accent/20' : 'border-line bg-surface/60'
  }`

export function ImportPanel({ pairs, suggested }: { pairs: ParsedPair[]; suggested: SuggestedList }) {
  const navigate = useNavigate()
  const { lists, addWords, createList } = useStore()

  const [mode, setMode] = useState<'existing' | 'new'>(lists.length ? 'existing' : 'new')
  const [listId, setListId] = useState(lists[0]?.id ?? '')
  const [name, setName] = useState(suggested.name)
  const [sourceLang, setSourceLang] = useState(suggested.sourceLang)
  const [targetLang, setTargetLang] = useState(suggested.targetLang)
  const [error, setError] = useState('')

  const validPairs = pairs.filter((pair) => pair.term.trim() && pair.translation.trim())

  const submit = () => {
    if (!validPairs.length) {
      setError('Bitte ergänze mindestens ein vollständiges Vokabelpaar.')
      return
    }
    if (mode === 'existing') {
      if (!listId) {
        setError('Bitte wähle eine Zielliste.')
        return
      }
      if (addWords(listId, validPairs) === 0) {
        setError('Alle erkannten Vokabeln sind in dieser Liste bereits vorhanden.')
        return
      }
      navigate(`/liste/${listId}`)
      return
    }
    if (sourceLang === targetLang) {
      setError('Ausgangs- und Zielsprache müssen unterschiedlich sein.')
      return
    }
    const list = createList({
      name: name.trim() || 'Gescannte Vokabeln',
      sourceLang,
      targetLang,
      words: validPairs,
    })
    navigate(`/liste/${list.id}`)
  }

  return (
    <div className="border-t border-line bg-surface-2 p-4 sm:p-5">
      <h3 className="text-xs font-bold uppercase tracking-wide text-muted">Wohin speichern?</h3>
      <div className="mt-2.5 grid gap-2">
        <label className={`${radioCard(mode === 'existing')} ${lists.length === 0 ? 'cursor-not-allowed opacity-60' : ''}`}>
          <input
            type="radio"
            name="target"
            className="mt-1 accent-[var(--accent)]"
            checked={mode === 'existing'}
            disabled={lists.length === 0}
            onChange={() => setMode('existing')}
          />
          <div className="min-w-0 flex-1">
            <span className="text-sm font-semibold text-ink">Bestehende Liste ergänzen</span>
            {mode === 'existing' && lists.length > 0 && (
              <select className="field mt-2" value={listId} onChange={(event) => setListId(event.target.value)}>
                {lists.map((list) => (
                  <option key={list.id} value={list.id}>
                    {list.name} · {getLanguage(list.sourceLang).name} → {getLanguage(list.targetLang).name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </label>

        <label className={radioCard(mode === 'new')}>
          <input
            type="radio"
            name="target"
            className="mt-1 accent-[var(--accent)]"
            checked={mode === 'new'}
            onChange={() => setMode('new')}
          />
          <div className="min-w-0 flex-1">
            <span className="text-sm font-semibold text-ink">Neue Liste anlegen</span>
            {mode === 'new' && (
              <div className="mt-2 space-y-2">
                <input
                  className="field"
                  placeholder="Name der neuen Liste"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    className="field"
                    aria-label="Ausgangssprache"
                    value={sourceLang}
                    onChange={(event) => setSourceLang(event.target.value)}
                  >
                    {LANGUAGES.map((language) => (
                      <option key={language.code} value={language.code}>
                        {language.flag} {language.name}
                      </option>
                    ))}
                  </select>
                  <select
                    className="field"
                    aria-label="Zielsprache"
                    value={targetLang}
                    onChange={(event) => setTargetLang(event.target.value)}
                  >
                    {LANGUAGES.map((language) => (
                      <option key={language.code} value={language.code}>
                        {language.flag} {language.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>
        </label>
      </div>

      {error && (
        <p className="mt-3 rounded-lg bg-warn-soft px-3 py-2 text-[12px] font-medium leading-relaxed text-warn-ink">
          {error}
        </p>
      )}

      <Button className="mt-3 w-full" variant="primary" onClick={submit} disabled={validPairs.length === 0}>
        <CheckCircle2 className="size-4" />
        {validPairs.length} Vokabel{validPairs.length === 1 ? '' : 'n'} übernehmen
      </Button>
    </div>
  )
}
