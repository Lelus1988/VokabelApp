import { useEffect, useRef, useState } from 'react'
import { AlertCircle, Camera, ImagePlus, Loader2, ScanLine, Sparkles, Upload } from 'lucide-react'
import { OCR_LANGUAGES } from '../../lib/languages'
import { recognizeImage, type OcrProgress } from '../../lib/ocr'
import { Button, ProgressBar } from '../ui'

type Tab = 'image' | 'text'

export function ScanSource({ onExtracted }: { onExtracted: (text: string) => void }) {
  const [tab, setTab] = useState<Tab>('image')
  const [ocrLanguage, setOcrLanguage] = useState('deu+eng')
  const [progress, setProgress] = useState<OcrProgress>({ status: '', progress: 0 })
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [rawText, setRawText] = useState('')
  const [pasteText, setPasteText] = useState('')
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)

  const uploadRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const previewUrl = useRef<string | null>(null)

  useEffect(
    () => () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current)
    },
    [],
  )

  const readFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Bitte wähle eine Bilddatei (JPG, PNG oder WEBP).')
      return
    }
    setError('')
    setRawText('')
    setBusy(true)
    setProgress({ status: 'Bild wird vorbereitet', progress: 0.02 })
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current)
    previewUrl.current = URL.createObjectURL(file)
    setPreview(previewUrl.current)

    try {
      const text = await recognizeImage(file, ocrLanguage, setProgress)
      setRawText(text)
      onExtracted(text)
    } catch (cause) {
      console.error(cause)
      setError(
        'Die Texterkennung konnte nicht geladen werden. Prüfe deine Internetverbindung – oder füge den Text unten ein.',
      )
      setTab('text')
    } finally {
      setBusy(false)
    }
  }

  const fileInput = (capture?: 'environment') => (
    <input
      ref={capture ? cameraRef : uploadRef}
      type="file"
      accept="image/*"
      capture={capture}
      className="hidden"
      onChange={(event) => {
        const file = event.target.files?.[0]
        if (file) void readFile(file)
        event.target.value = ''
      }}
    />
  )

  return (
    <section className="card overflow-hidden">
      <div className="flex border-b border-line">
        {(
          [
            { id: 'image', label: 'Foto scannen', icon: <Camera className="size-4" /> },
            { id: 'text', label: 'Text einfügen', icon: <ScanLine className="size-4" /> },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`flex flex-1 items-center justify-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
              tab === item.id
                ? 'border-accent text-accent'
                : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      <div className="p-4 sm:p-5">
        {tab === 'image' ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-surface-2 p-3">
              <span className="label mb-1">Sprache auf dem Foto</span>
              <select
                className="field"
                value={ocrLanguage}
                onChange={(event) => setOcrLanguage(event.target.value)}
                disabled={busy}
              >
                {OCR_LANGUAGES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[11px] text-muted">
                Mehrsprachige Vokabellisten: „Deutsch + Englisch“ funktioniert am besten.
              </p>
            </div>

            {busy ? (
              <div className="rounded-xl border border-accent/25 bg-accent-soft p-5">
                <div className="flex items-center gap-3">
                  <Loader2 className="size-5 animate-spin text-accent" />
                  <div>
                    <p className="text-sm font-bold text-accent">{progress.status || 'Erkennung läuft'}</p>
                    <p className="text-xs text-accent/80">
                      {Math.round(Math.min(1, progress.progress) * 100)} % · Das dauert beim ersten Mal ein paar
                      Sekunden.
                    </p>
                  </div>
                </div>
                <ProgressBar value={progress.progress * 100} className="mt-4 bg-surface/70" />
              </div>
            ) : (
              <div
                onDragOver={(event) => {
                  event.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                  event.preventDefault()
                  setDragging(false)
                  const file = event.dataTransfer.files?.[0]
                  if (file) void readFile(file)
                }}
                className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-8 text-center transition ${
                  dragging ? 'border-accent bg-accent-soft' : 'border-line bg-surface-2 hover:border-accent/40'
                }`}
              >
                <div className="mb-3 grid size-12 place-items-center rounded-2xl bg-surface text-accent shadow-sm ring-1 ring-line">
                  <ImagePlus className="size-6" />
                </div>
                <p className="text-sm font-bold text-ink">Bild hierher ziehen</p>
                <p className="mt-1 max-w-xs text-xs text-muted">
                  JPG, PNG oder WEBP · gute Ausleuchtung und scharfe Schrift verbessern das Ergebnis.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Button size="sm" variant="primary" onClick={() => uploadRef.current?.click()}>
                    <Upload className="size-4" />
                    Bild auswählen
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="sm:hidden"
                    onClick={() => cameraRef.current?.click()}
                  >
                    <Camera className="size-4" />
                    Kamera
                  </Button>
                </div>
                {fileInput()}
                {fileInput('environment')}
              </div>
            )}

            {preview && (
              <div className="overflow-hidden rounded-xl border border-line bg-surface-2">
                <img src={preview} alt="Hochgeladenes Vokabelbild" className="max-h-64 w-full object-contain" />
              </div>
            )}

            {rawText && (
              <details className="rounded-xl border border-line bg-surface px-3 py-2">
                <summary className="cursor-pointer text-xs font-semibold text-muted">
                  Erkannten Text anzeigen
                </summary>
                <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap text-[11px] leading-relaxed text-muted">
                  {rawText}
                </pre>
              </details>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-muted">
              Text aus einer Vokabelliste einfügen – eine Vokabel pro Zeile. Trennzeichen:{' '}
              <code className="rounded bg-surface-2 px-1.5 py-0.5">–</code>,{' '}
              <code className="rounded bg-surface-2 px-1.5 py-0.5">|</code>,{' '}
              <code className="rounded bg-surface-2 px-1.5 py-0.5">;</code> oder Tabulator.
            </p>
            <textarea
              className="field min-h-56 font-mono text-[13px]"
              placeholder={'la casa – das Haus\nel perro – der Hund\naprender | lernen'}
              value={pasteText}
              onChange={(event) => setPasteText(event.target.value)}
            />
            <Button variant="primary" disabled={!pasteText.trim()} onClick={() => onExtracted(pasteText)}>
              <Sparkles className="size-4" />
              Text auswerten
            </Button>
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-danger/25 bg-danger-soft p-3 text-xs leading-relaxed text-danger-ink">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </section>
  )
}
