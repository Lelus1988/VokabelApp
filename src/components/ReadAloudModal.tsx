import { useEffect, useMemo, useState } from 'react'
import { Info, Play, Volume2 } from 'lucide-react'
import { useStore } from '../store'
import { getLanguage } from '../lib/languages'
import { speak, speakSequence, speechSupported, stopSpeaking } from '../lib/speech'
import { Button, Modal } from './ui'

export function ReadAloudModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lists } = useStore()
  const withWords = useMemo(() => lists.filter((list) => list.words.length > 0), [lists])
  const [selectedId, setSelectedId] = useState('')

  useEffect(() => {
    if (!open) {
      stopSpeaking()
      return
    }
    setSelectedId((current) =>
      withWords.some((list) => list.id === current) ? current : (withWords[0]?.id ?? ''),
    )
  }, [open, withWords])

  const selected = withWords.find((list) => list.id === selectedId) ?? withWords[0]
  const supported = speechSupported()

  return (
    <Modal
      open={open}
      title="Vorlesen"
      description="Höre dir Wörter und Übersetzungen in deinem Tempo an."
      onClose={onClose}
      footer={
        <Button variant="primary" onClick={onClose}>
          Fertig
        </Button>
      }
    >
      {!supported ? (
        <div className="flex gap-3 rounded-2xl bg-warn-soft p-4 text-sm text-warn-ink">
          <Info className="mt-0.5 size-4 shrink-0" />
          <p>
            Dein Browser unterstützt die Sprachausgabe nicht. Du kannst die Wörter trotzdem in der
            Liste antippen und selbst laut lesen.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="label" htmlFor="read-list">
              Lektion
            </label>
            <select
              id="read-list"
              className="field"
              value={selected?.id ?? ''}
              onChange={(event) => setSelectedId(event.target.value)}
              disabled={!withWords.length}
            >
              {withWords.map((list) => (
                <option key={list.id} value={list.id}>
                  {list.name} · {list.words.length} Vokabeln
                </option>
              ))}
              {!withWords.length && <option value="">Noch keine Vokabeln</option>}
            </select>
          </div>

          {selected && (
            <>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-muted">
                  {getLanguage(selected.sourceLang).flag} {getLanguage(selected.sourceLang).name} →{' '}
                  {getLanguage(selected.targetLang).name}
                </p>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() =>
                    speakSequence(
                      selected.words.flatMap((word) => [
                        { text: word.term, lang: selected.sourceLang },
                        { text: word.translation, lang: selected.targetLang },
                      ]),
                    )
                  }
                >
                  <Play className="size-3.5" />
                  Alle anhören
                </Button>
              </div>

              <div className="divide-y divide-line overflow-hidden rounded-2xl bg-surface-2">
                {selected.words.map((word) => (
                  <div key={word.id} className="flex items-center gap-2 px-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-ink">{word.term}</p>
                      <p className="truncate text-[12px] text-muted">{word.translation}</p>
                    </div>
                    <button
                      onClick={() => speak(word.term, selected.sourceLang)}
                      aria-label={`${word.term} vorlesen`}
                      className="grid size-8 shrink-0 place-items-center rounded-full bg-info-soft text-info-ink transition hover:bg-info/20"
                    >
                      <Volume2 className="size-4" />
                    </button>
                    <button
                      onClick={() => speak(word.translation, selected.targetLang)}
                      aria-label={`${word.translation} vorlesen`}
                      className="grid size-8 shrink-0 place-items-center rounded-full bg-accent-soft text-accent transition hover:bg-accent/15"
                    >
                      <span className="text-[12px] font-black" aria-hidden>
                        {getLanguage(selected.targetLang).flag}
                      </span>
                    </button>
                  </div>
                ))}
              </div>

              <p className="flex items-start gap-2 text-[12px] leading-relaxed text-subtle">
                <Info className="mt-0.5 size-3.5 shrink-0" />
                Die Stimmen kommen von deinem Browser. Die Aussprache kann je nach Gerät etwas
                variieren.
              </p>
            </>
          )}
        </div>
      )}
    </Modal>
  )
}
