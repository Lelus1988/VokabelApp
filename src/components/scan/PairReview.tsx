import { Plus, Trash2 } from 'lucide-react'
import type { ParsedPair } from '../../types'
import { Button } from '../ui'

export function PairReview({
  pairs,
  skipped,
  onChange,
}: {
  pairs: ParsedPair[]
  skipped: string[]
  onChange: (pairs: ParsedPair[]) => void
}) {
  const update = (index: number, patch: Partial<ParsedPair>) =>
    onChange(pairs.map((pair, i) => (i === index ? { ...pair, ...patch } : pair)))

  return (
    <div className="max-h-[420px] flex-1 overflow-y-auto">
      {pairs.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-semibold text-ink">Keine Paare erkannt</p>
          <p className="mx-auto mt-1 max-w-xs text-xs text-muted">
            Ergänze die Vokabeln von Hand oder versuche es mit einem schärferen Foto.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-line">
          {pairs.map((pair, index) => (
            <div key={index} className="flex items-start gap-2 px-3 py-2.5 sm:px-4">
              <span className="w-5 pt-2 text-right text-[11px] font-semibold text-subtle">{index + 1}</span>
              <div className="grid flex-1 gap-1.5 sm:grid-cols-2">
                <input
                  className="field py-2 text-sm"
                  value={pair.term}
                  placeholder="Ausgangssprache"
                  onChange={(event) => update(index, { term: event.target.value })}
                />
                <input
                  className="field py-2 text-sm"
                  value={pair.translation}
                  placeholder="Zielsprache"
                  onChange={(event) => update(index, { translation: event.target.value })}
                />
              </div>
              <button
                onClick={() => onChange(pairs.filter((_, i) => i !== index))}
                aria-label="Zeile entfernen"
                className="mt-1 rounded-lg p-1.5 text-subtle transition hover:bg-danger-soft hover:text-danger-ink"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="px-3 py-3 sm:px-4">
        <Button size="sm" variant="ghost" onClick={() => onChange([...pairs, { term: '', translation: '' }])}>
          <Plus className="size-4" />
          Zeile hinzufügen
        </Button>
      </div>

      {skipped.length > 0 && (
        <details className="mx-3 mb-3 rounded-xl bg-warn-soft px-3 py-2 text-xs text-warn-ink sm:mx-4">
          <summary className="cursor-pointer font-semibold">
            {skipped.length} Zeile{skipped.length === 1 ? '' : 'n'} ohne erkennbares Paar
          </summary>
          <ul className="mt-2 space-y-1 pl-4 text-[11px] leading-relaxed text-warn-ink">
            {skipped.slice(0, 8).map((line) => (
              <li key={line} className="list-disc">
                {line}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}
