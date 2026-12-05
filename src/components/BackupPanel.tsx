import { useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, Download, HardDrive, Upload } from 'lucide-react'
import { useStore } from '../store'
import { downloadBackup, parseBackup } from '../lib/backup'
import { Button, Modal } from './ui'

interface Feedback {
  tone: 'success' | 'error'
  text: string
}

export function BackupPanel({ compact = false }: { compact?: boolean }) {
  const { lists, progress, importData } = useStore()
  const inputRef = useRef<HTMLInputElement>(null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  /** Parsed backup waiting for an explicit confirmation, so a wrong file cannot wipe data. */
  const [pending, setPending] = useState<{ name: string; data: ReturnType<typeof parseBackup> } | null>(
    null,
  )

  const exportNow = () => {
    downloadBackup(lists, progress)
    setFeedback({
      tone: 'success',
      text: 'Backup gespeichert. Die Datei enthält alle Listen und den Lernstand.',
    })
  }

  const importFile = async (file: File) => {
    setFeedback(null)
    try {
      const data = parseBackup(await file.text())
      setPending({ name: file.name, data })
    } catch (error) {
      setFeedback({
        tone: 'error',
        text: error instanceof Error ? error.message : 'Das Backup konnte nicht gelesen werden.',
      })
    }
  }

  const confirmImport = () => {
    if (!pending) return
    importData({ lists: pending.data.lists, progress: pending.data.progress })
    setFeedback({
      tone: 'success',
      text: `${pending.data.lists.length} Listen importiert. Deine bisherigen Listen wurden ersetzt.`,
    })
    setPending(null)
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <Button variant="secondary" onClick={exportNow} disabled={!lists.length}>
          <Download className="size-4" />
          Backup exportieren
        </Button>
        <Button variant="secondary" onClick={() => inputRef.current?.click()}>
          <Upload className="size-4" />
          Backup importieren
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void importFile(file)
            event.target.value = ''
          }}
        />
      </div>

      {pending && (
        <div
          role="alertdialog"
          aria-label="Import bestätigen"
          className="rounded-2xl bg-warn-soft px-3.5 py-3 text-warn-ink"
        >
          <p className="flex items-start gap-2 text-xs font-semibold leading-relaxed">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span>
              „{pending.name}“ enthält {pending.data.lists.length} Listen. Alle aktuellen Listen und der
              Lernstand werden dabei ersetzt.
            </span>
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <Button size="sm" variant="primary" onClick={confirmImport}>
              Ersetzen
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setPending(null)}>
              Abbrechen
            </Button>
          </div>
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className={`flex items-start gap-2 rounded-2xl px-3.5 py-3 text-xs font-medium ${
            feedback.tone === 'success'
              ? 'bg-ok-soft text-ok-ink'
              : 'bg-danger-soft text-danger-ink'
          }`}
        >
          {feedback.tone === 'success' ? (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          ) : (
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          )}
          <p>{feedback.text}</p>
        </div>
      )}

      {!compact && (
        <p className="flex items-start gap-2 text-[12px] leading-relaxed text-subtle">
          <HardDrive className="mt-0.5 size-3.5 shrink-0" />
          Alle Listen, Vokabeln, Lernstände und Einstellungen liegen in der lokalen Datenbank dieses
          Geräts (IndexedDB) und bleiben dort auch nach einem Neustart erhalten. Ein Import ersetzt die
          aktuellen Listen und den Lernstand; exportiere vorher zur Sicherheit ein Backup.
        </p>
      )}
    </div>
  )
}

export function BackupDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal
      open={open}
      title="Import & Export"
      description="Sichere deine Listen als JSON oder spiele ein Backup zurück."
      onClose={onClose}
      footer={
        <Button variant="primary" onClick={onClose}>
          Fertig
        </Button>
      }
    >
      <BackupPanel />
    </Modal>
  )
}
