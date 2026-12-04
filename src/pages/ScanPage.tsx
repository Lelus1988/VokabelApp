import { useState } from 'react'
import { RotateCcw, ScanLine } from 'lucide-react'
import { ScanSource } from '../components/scan/ScanSource'
import { PairReview } from '../components/scan/PairReview'
import { ImportPanel } from '../components/scan/ImportPanel'
import { Badge, Button, PageHeader } from '../components/ui'
import { guessLanguages, parseVocabText } from '../lib/parse'
import { getLanguage } from '../lib/languages'
import type { ParsedPair } from '../types'

interface Extraction {
  pairs: ParsedPair[]
  skipped: string[]
  suggested: { name: string; sourceLang: string; targetLang: string }
}

export default function ScanPage() {
  const [extraction, setExtraction] = useState<Extraction | null>(null)
  const [scanId, setScanId] = useState(0)

  const handleExtracted = (text: string) => {
    const { pairs, skipped } = parseVocabText(text)
    const { source: guessedSource, target: guessedTarget } = guessLanguages(text)
    const sourceLang = guessedSource ?? 'en'
    const targetLang = guessedTarget ?? (sourceLang === 'de' ? 'en' : 'de')

    setExtraction({
      pairs,
      skipped,
      suggested: {
        name: `Scan · ${getLanguage(sourceLang).name} – ${getLanguage(targetLang).name}`,
        sourceLang,
        targetLang,
      },
    })
    setScanId((value) => value + 1)
  }

  const validCount = extraction
    ? extraction.pairs.filter((pair) => pair.term.trim() && pair.translation.trim()).length
    : 0

  return (
    <div>
      <PageHeader
        eyebrow="Foto & Text"
        title="Vokabeln scannen"
        description="Fotografiere eine Seite aus deinem Buch oder lade ein Bild hoch – die App erkennt den Text und sortiert ihn in Vokabelpaare."
        actions={
          extraction ? (
            <Button variant="secondary" onClick={() => setExtraction(null)}>
              <RotateCcw className="size-4" />
              Verwerfen
            </Button>
          ) : undefined
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
        <ScanSource onExtracted={handleExtracted} />

        <section className="card flex flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
            <div>
              <h2 className="text-sm font-bold text-ink">Erkannte Vokabeln</h2>
              <p className="text-xs text-muted">
                {extraction ? 'Prüfen und bei Bedarf korrigieren.' : 'Nach dem Scan erscheinen hier die Paare.'}
              </p>
            </div>
            {extraction && (
              <Badge tone="indigo">
                {validCount} Paar{validCount === 1 ? '' : 'e'}
              </Badge>
            )}
          </div>

          {!extraction ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-14 text-center">
              <div className="mb-3 grid size-11 place-items-center rounded-2xl bg-surface-2 text-subtle">
                <ScanLine className="size-5" />
              </div>
              <p className="text-sm font-semibold text-ink">Noch keine Vokabeln</p>
              <p className="mt-1 max-w-xs text-xs text-muted">
                Starte links mit einem Foto – oder füge eine Liste als Text ein.
              </p>
            </div>
          ) : (
            <>
              <PairReview
                pairs={extraction.pairs}
                skipped={extraction.skipped}
                onChange={(pairs) => setExtraction((current) => (current ? { ...current, pairs } : current))}
              />
              <ImportPanel key={scanId} pairs={extraction.pairs} suggested={extraction.suggested} />
            </>
          )}
        </section>
      </div>

      <div className="mt-4 rounded-2xl border border-line bg-surface/60 p-4 text-xs leading-relaxed text-muted">
        <strong className="font-semibold text-ink">So funktioniert die Erkennung:</strong> Das Bild wird lokal
        im Browser vorbereitet und ausgewertet – es wird nicht auf einen Server hochgeladen. Für die
        Texterkennung lädt der Browser einmalig Sprachdaten aus dem Internet. Klappt etwas nicht, kannst du den
        Text jederzeit manuell einfügen.
      </div>
    </div>
  )
}
