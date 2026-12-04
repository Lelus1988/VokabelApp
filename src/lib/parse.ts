import type { ParsedPair } from '../types'

/** Pipes, tabs, spaced dashes, semicolons, equals signs or wide gaps separate the two columns. */
const SEPARATOR =
  /(?:\s*\|\s*)|(?:\t+)|(?:\s+[–—−-]\s*)|(?:\s*[–—−]\s+)|[–—−]|(?:\s*;\s*)|(?:\s*=\s*)|(?:\s{2,})/

/** Page headers such as "Seite 12" or "Unit 4" are not vocabulary. */
const HEADER_LINE = /^(?:seite|page|datum|date|unit|lektion|kapitel)\s*[.:]?\s*\d*\s*$/i
const NUMBERING = /^\s*(?:\(?\d{1,3}[.)\]]|[-•*])\s+/

export interface ParseResult {
  pairs: ParsedPair[]
  skipped: string[]
}

/**
 * Turns pasted or OCR-extracted text into word pairs.
 * Supports "Haus – house", "Haus | house", "Haus\thouse", "1. Haus - house"
 * and three-column rows (word, translation, hint).
 */
export function parseVocabText(raw: string): ParseResult {
  const lines = raw
    .replace(/\r\n?/g, '\n')
    .replace(/[|¦]/g, ' | ')
    .split('\n')
    .map((line) => line.replace(/\u00a0/g, ' ').trim())
    .filter(Boolean)

  const pairs: ParsedPair[] = []
  const skipped: string[] = []
  const seen = new Set<string>()

  for (const original of lines) {
    const line = original.replace(NUMBERING, '').trim()
    const parts = line.split(SEPARATOR).map(cleanCell).filter(Boolean)

    if (HEADER_LINE.test(line) || parts.length < 2) {
      skipped.push(original)
      continue
    }

    const [term, translation, ...rest] = parts
    if (term.length > 120 || translation.length > 160) {
      skipped.push(original)
      continue
    }

    const key = `${term.toLocaleLowerCase()}::${translation.toLocaleLowerCase()}`
    if (seen.has(key)) continue
    seen.add(key)

    pairs.push({
      term,
      translation,
      note: rest.length ? rest.join(' · ').slice(0, 160) : undefined,
    })
  }

  return { pairs, skipped }
}

function cleanCell(value: string): string {
  return value
    .replace(/^[\s•*·–—−-]+/, '')
    .replace(/[\s•·]+$/, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

const LANGUAGE_MARKERS: Array<[string, RegExp]> = [
  ['de', /\b(der|die|das|und|nicht|ich|ein|eine|mit|ist|auf|haus|gehen)\b/],
  ['en', /\b(the|and|not|with|is|to|of|house|go|this)\b/],
  ['es', /\b(el|la|los|las|y|con|es|de|una|casa|ir)\b/],
  ['fr', /\b(le|la|les|et|avec|est|une|maison|aller)\b/],
  ['it', /\b(il|lo|gli|e|con|è|una|casa|andare)\b/],
]

/** Best-effort detection of the languages used in a list, based on common function words. */
export function guessLanguages(text: string): { source?: string; target?: string } {
  const lower = ` ${text.toLocaleLowerCase()} `
  const ranked = LANGUAGE_MARKERS.map(
    ([code, pattern]) => [code, (lower.match(new RegExp(pattern.source, 'g')) ?? []).length] as const,
  )
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])

  const source = ranked[0]?.[0]
  const target = ranked.find(([code]) => code !== source)?.[0]
  return { source, target }
}
