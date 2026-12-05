import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ClipboardPaste,
  GraduationCap,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { useStore } from '../store'
import { Badge, Button, IconButton, Modal, ProgressBar } from '../components/ui'
import { LANGUAGES } from '../lib/languages'
import { parseVocabText } from '../lib/parse'
import { listMastery } from '../lib/session'
import type { Word } from '../types'

function LanguageSelect({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <select
      aria-label={label}
      className="rounded-lg border border-line bg-surface px-2 py-1 text-xs font-semibold text-muted focus:border-accent/40 focus:outline-none"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {LANGUAGES.map((language) => (
        <option key={language.code} value={language.code}>
          {language.flag} {language.name}
        </option>
      ))}
    </select>
  )
}

function WordRow({
  listId,
  word,
  known,
  autoFocus,
  onFocused,
}: {
  listId: string
  word: Word
  known: boolean
  autoFocus: boolean
  onFocused: () => void
}) {
  const { updateWord, deleteWord, setKnown } = useStore()

  return (
    <div
      className={`grid gap-2 px-4 py-3 transition sm:grid-cols-[1fr_1fr_0.8fr_auto_auto] sm:items-center sm:gap-3 sm:px-5 ${
        known ? 'bg-ok-soft' : ''
      }`}
    >
      <div>
        <span className="mb-1 block text-[12px] font-bold uppercase tracking-wide text-subtle sm:hidden">
          Ausgangssprache
        </span>
        <input
          autoFocus={autoFocus}
          onFocus={onFocused}
          className="field py-2 text-sm"
          value={word.term}
          placeholder="Wort"
          onChange={(event) => updateWord(listId, word.id, { term: event.target.value })}
        />
      </div>
      <div>
        <span className="mb-1 block text-[12px] font-bold uppercase tracking-wide text-subtle sm:hidden">
          Zielsprache
        </span>
        <input
          className="field py-2 text-sm"
          value={word.translation}
          placeholder="Übersetzung"
          onChange={(event) => updateWord(listId, word.id, { translation: event.target.value })}
        />
      </div>
      <input
        className="field py-2 text-xs text-muted"
        value={word.note ?? ''}
        placeholder="Notiz (optional)"
        onChange={(event) => updateWord(listId, word.id, { note: event.target.value })}
      />
      <div className="flex items-center justify-between gap-2 sm:justify-center">
        <button
          onClick={() => setKnown(word.id, !known)}
          aria-pressed={known}
          className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-bold transition ${
            known ? 'bg-ok-soft text-ok-ink' : 'bg-surface-2 text-muted hover:bg-surface-3'
          }`}
        >
          {known ? <Check className="size-3.5" /> : <X className="size-3.5" />}
          {known ? 'Gelernt' : 'Offen'}
        </button>
        <IconButton
          label={`${word.term || 'Vokabel'} löschen`}
          className="sm:hidden"
          onClick={() => deleteWord(listId, word.id)}
        >
          <Trash2 className="size-4" />
        </IconButton>
      </div>
      <IconButton
        label={`${word.term || 'Vokabel'} löschen`}
        className="hidden sm:inline-flex"
        onClick={() => deleteWord(listId, word.id)}
      >
        <Trash2 className="size-4" />
      </IconButton>
    </div>
  )
}

export default function ListEditor() {
  const { listId } = useParams<{ listId: string }>()
  const navigate = useNavigate()
  const { lists, progress, updateList, deleteList, addWords, addBlankWord } = useStore()

  const [pasteOpen, setPasteOpen] = useState(false)
  const [pasteText, setPasteText] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [focusId, setFocusId] = useState<string | null>(null)

  const list = lists.find((item) => item.id === listId)
  const parsed = useMemo(() => (pasteText.trim() ? parseVocabText(pasteText) : null), [pasteText])

  if (!list) {
    return (
      <div className="card mx-auto max-w-lg p-8 text-center">
        <h1 className="text-lg font-bold">Liste nicht gefunden</h1>
        <p className="mt-1 text-sm text-muted">Vielleicht wurde sie gelöscht.</p>
        <Link to="/" className="mt-5 inline-block">
          <Button variant="primary">Zur Übersicht</Button>
        </Link>
      </div>
    )
  }

  const mastery = listMastery(list, progress)

  const addRow = () => setFocusId(addBlankWord(list.id))

  const importPaste = () => {
    if (!parsed?.pairs.length) return
    addWords(list.id, parsed.pairs)
    setPasteText('')
    setPasteOpen(false)
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition hover:text-ink"
        >
          <ArrowLeft className="size-4" />
          Übersicht
        </Link>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="primary"
            disabled={list.words.length === 0}
            onClick={() => navigate(`/lernen?list=${list.id}`)}
          >
            <GraduationCap className="size-4" />
            Lernen
          </Button>
          <Button size="sm" variant="danger" onClick={() => setConfirmDelete(true)}>
            <Trash2 className="size-4" />
            <span className="hidden sm:inline">Löschen</span>
          </Button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="border-b border-line bg-linear-to-br from-surface to-surface-2 p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0 flex-1">
              <input
                aria-label="Name der Liste"
                className="w-full rounded-lg border border-transparent bg-transparent px-0 py-0.5 text-xl font-extrabold tracking-tight text-ink transition hover:border-line hover:bg-surface focus:border-accent/40 focus:bg-surface focus:px-2 focus:outline-none sm:text-2xl"
                value={list.name}
                onChange={(event) => updateList(list.id, { name: event.target.value })}
              />
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <LanguageSelect
                  label="Ausgangssprache"
                  value={list.sourceLang}
                  onChange={(sourceLang) => updateList(list.id, { sourceLang })}
                />
                <span className="text-xs font-bold text-subtle">→</span>
                <LanguageSelect
                  label="Zielsprache"
                  value={list.targetLang}
                  onChange={(targetLang) => updateList(list.id, { targetLang })}
                />
                <Badge>{list.words.length} Vokabeln</Badge>
                <Badge tone="emerald">{mastery.known} gelernt</Badge>
              </div>
            </div>

            <div className="w-full lg:w-56">
              <div className="mb-1.5 flex items-center justify-between text-[12px] font-semibold">
                <span className="text-subtle">Fortschritt</span>
                <span className="text-muted">{mastery.percent}%</span>
              </div>
              <ProgressBar value={mastery.percent} />
              <p className="mt-2 text-[12px] text-subtle">Änderungen werden automatisch gespeichert.</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 px-4 py-3 sm:px-5">
          <Button size="sm" variant="primary" onClick={addRow}>
            <Plus className="size-4" />
            Vokabel hinzufügen
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setPasteOpen((open) => !open)}>
            <ClipboardPaste className="size-4" />
            Einfügen
            <ChevronDown className={`size-3.5 transition ${pasteOpen ? 'rotate-180' : ''}`} />
          </Button>
        </div>

        {pasteOpen && (
          <div className="border-y border-line bg-surface-2 px-4 py-4 sm:px-5">
            <p className="mb-2 text-xs text-muted">
              Eine Vokabel pro Zeile, z. B.{' '}
              <code className="rounded bg-surface px-1.5 py-0.5 text-[12px]">house – das Haus</code>. Trenner:{' '}
              <code className="rounded bg-surface px-1.5 py-0.5 text-[12px]">–</code>,{' '}
              <code className="rounded bg-surface px-1.5 py-0.5 text-[12px]">|</code>,{' '}
              <code className="rounded bg-surface px-1.5 py-0.5 text-[12px]">;</code> oder Tabulator.
            </p>
            <textarea
              className="field min-h-28 font-mono text-[13px]"
              placeholder={'house – das Haus\nto learn – lernen\nfriend | der Freund'}
              value={pasteText}
              onChange={(event) => setPasteText(event.target.value)}
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-muted">
                {parsed
                  ? `${parsed.pairs.length} Paar${parsed.pairs.length === 1 ? '' : 'e'} erkannt${
                      parsed.skipped.length ? ` · ${parsed.skipped.length} Zeile(n) übersprungen` : ''
                    }`
                  : 'Noch kein Text eingefügt.'}
              </p>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => setPasteText('')}>
                  Leeren
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  disabled={!parsed?.pairs.length}
                  onClick={importPaste}
                >
                  Übernehmen
                </Button>
              </div>
            </div>
          </div>
        )}

        {list.words.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto mb-3 grid size-11 place-items-center rounded-2xl bg-surface-2 text-subtle">
              <Plus className="size-5" />
            </div>
            <h2 className="text-sm font-bold text-ink">Diese Liste ist noch leer</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
              Füge deine erste Vokabel hinzu oder übernimm eine ganze Liste über „Einfügen“.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-line">
            <div className="hidden gap-3 bg-surface-2 px-5 py-2 text-[12px] font-bold uppercase tracking-wide text-subtle sm:grid sm:grid-cols-[1fr_1fr_0.8fr_auto_auto]">
              <span>{LANGUAGES.find((language) => language.code === list.sourceLang)?.name ?? 'Ausgangssprache'}</span>
              <span>{LANGUAGES.find((language) => language.code === list.targetLang)?.name ?? 'Zielsprache'}</span>
              <span>Notiz</span>
              <span className="w-16 text-center">Gelernt</span>
              <span className="w-8" />
            </div>

            {list.words.map((word) => (
              <WordRow
                key={word.id}
                listId={list.id}
                word={word}
                known={Boolean(progress[word.id]?.known)}
                autoFocus={word.id === focusId}
                onFocused={() => setFocusId(null)}
              />
            ))}
          </div>
        )}
      </div>

      <p className="mt-4 px-1 text-xs text-subtle">
        Tipp: Vokabeln mit „/“ trennen, wenn mehrere Übersetzungen gelten – z. B. „to go / to walk“. Im
        Abfrage-Modus zählt jede Variante.
      </p>

      <Modal
        open={confirmDelete}
        title="Liste löschen?"
        onClose={() => setConfirmDelete(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
              Abbrechen
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                deleteList(list.id)
                navigate('/')
              }}
            >
              <Trash2 className="size-4" />
              Löschen
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-muted">
          „{list.name}“ mit {list.words.length} Vokabeln wird dauerhaft entfernt.
        </p>
      </Modal>
    </div>
  )
}
