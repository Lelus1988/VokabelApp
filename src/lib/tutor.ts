import { checkAnswer } from './answer'
import type { Difficulty } from './difficulty'
import { profileSummary } from './difficulty'
import { getLanguage } from './languages'
import type { ChatTone, Direction, Profile, Word, WordList } from '../types'

export interface PendingQuiz {
  word: Word
  direction: Direction
}

export interface TutorReply {
  text: string
  pending: PendingQuiz | null
}

interface TutorContext {
  message: string
  lists: WordList[]
  profile: Profile
  difficulty: Difficulty
  tone: ChatTone
  pending: PendingQuiz | null
}

interface WordEntry {
  word: Word
  list: WordList
}

const OPENERS: Record<ChatTone, string> = {
  freundlich: 'Gerne! ',
  motivierend: 'Stark, dass du fragst! ',
  sachlich: '',
  locker: 'Klar, kein Ding: ',
}

const CLOSERS: Record<ChatTone, string> = {
  freundlich: '\n\nSag Bescheid, wenn du noch etwas wissen möchtest.',
  motivierend: '\n\nDu schaffst das – Schritt für Schritt.',
  sachlich: '',
  locker: '\n\nAlles easy – frag einfach weiter.',
}

function decorate(text: string, tone: ChatTone): string {
  return `${OPENERS[tone]}${text}${CLOSERS[tone]}`
}

function allWords(lists: WordList[]): WordEntry[] {
  return lists.flatMap((list) =>
    list.words
      .filter((word) => word.term.trim() && word.translation.trim())
      .map((word) => ({ word, list })),
  )
}

function matchesWord(message: string, phrase: string): boolean {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(?<![\\p{L}])${escaped}(?![\\p{L}])`, 'iu').test(message)
}

function findWord(lists: WordList[], message: string): WordEntry | null {
  const entries = allWords(lists)

  const direct = entries.find(
    ({ word }) => word.term.length >= 3 && matchesWord(message, word.term),
  )
  if (direct) return direct

  const reverse = entries.find(
    ({ word }) => word.translation.length >= 4 && matchesWord(message, word.translation),
  )
  if (reverse) return reverse

  const tokens = message
    .toLocaleLowerCase()
    .split(/[^\p{L}]+/u)
    .filter((token) => token.length >= 4)
  return (
    entries.find(({ word }) => {
      const term = word.term.toLocaleLowerCase()
      return tokens.some((token) => term.includes(token) || token.includes(term))
    }) ?? null
  )
}

function explainWord(entry: WordEntry, ctx: TutorContext): string {
  const { word, list } = entry
  const depth = ctx.difficulty.depth
  const languages = `${getLanguage(list.sourceLang).name} → ${getLanguage(list.targetLang).name}`

  const lines = [`„${word.term}“ heißt „${word.translation}“.`]
  if (word.note) {
    lines.push(depth === 'einfach' ? `Das ist ${word.note.toLocaleLowerCase()}.` : `Hinweis: ${word.note}.`)
  }
  lines.push(`Aus deiner Liste „${list.name}“ (${languages}).`)

  const siblings = list.words.filter((item) => item.id !== word.id).slice(0, 2)
  if (siblings.length) {
    lines.push(
      `Verwandte Vokabeln: ${siblings.map((item) => `„${item.term}“ (${item.translation})`).join(', ')}.`,
    )
  }

  lines.push('')
  lines.push(depth === 'einfach' ? 'So lernst du es:' : 'So verankerst du es:')
  lines.push('• Sprich das Wort dreimal laut und schreibe es einmal ab.')
  if (depth !== 'einfach') lines.push('• Bau einen eigenen Satz mit dem Wort und lies ihn laut vor.')
  if (depth === 'tief') {
    lines.push('• Achte auf Wortart, Genus und typische Begleiter – dann sitzt die Form gleich mit.')
    lines.push('• Prüfe, ob du das Wort auch in der Gegenrichtung abrufen kannst.')
  }

  return decorate(lines.join('\n'), ctx.tone)
}

interface GrammarTopic {
  match: RegExp
  title: string
  short: string[]
  deep: string[]
  example: string
}

const GRAMMAR_TOPICS: GrammarTopic[] = [
  {
    match: /\bser\b|\bestar\b/i,
    title: 'ser vs. estar',
    short: [
      '„ser“ beschreibt, was jemand grundsätzlich ist: Herkunft, Beruf, Eigenschaft.',
      '„estar“ beschreibt, wo oder wie jemand gerade ist: Ort, Stimmung, Zustand.',
    ],
    deep: [
      'Merke: ser = Identität, estar = Zustand.',
      'Bei Adjektiven kann sich die Bedeutung ändern: „es aburrido“ = ist langweilig, „está aburrido“ = ist gelangweilt.',
    ],
    example: 'Soy estudiante. – Ich bin Student.\nEstoy en casa. – Ich bin zu Hause.',
  },
  {
    match: /pass[ée] compos|avoir|être/i,
    title: 'Passé composé',
    short: [
      'Du bildest es aus avoir oder être + Participe passé.',
      'Die meisten Verben nehmen avoir, Bewegungsverben oft être.',
    ],
    deep: [
      'Bei être richtet sich das Participe passé in Genus und Numerus nach dem Subjekt.',
      'Signalwörter: hier, déjà, depuis – dann ist oft das Passé composé richtig.',
    ],
    example: "J'ai mangé. – Ich habe gegessen.\nElle est partie. – Sie ist gegangen.",
  },
  {
    match: /present perfect|past simple|simple past|since|for/i,
    title: 'Present Perfect vs. Simple Past',
    short: [
      'Present Perfect: have/has + 3. Form, wenn die Handlung bis jetzt wichtig ist.',
      'Simple Past: abgeschlossene Handlung mit klarem Zeitpunkt.',
    ],
    deep: [
      'Signalwörter Present Perfect: since, for, yet, already, just.',
      'Signalwörter Simple Past: yesterday, last week, in 2020.',
    ],
    example: 'I have lost my keys. – Ich habe meine Schlüssel verloren.\nI lost my keys yesterday. – Ich habe sie gestern verloren.',
  },
  {
    match: /artikel|article|el la|le la|plural|genus|geschlecht/i,
    title: 'Artikel und Geschlecht',
    short: [
      'Im Spanischen und Französischen sind Nomen männlich oder weiblich.',
      'Lerne das Geschlecht am besten immer direkt mit dem Nomen.',
    ],
    deep: [
      'Spanisch: el / la, Plural los / las. Ausnahmen wie „el agua“ (feminin) solltest du gesondert lernen.',
      'Französisch: le / la / les, un / une / des. Bei Vokalen wird „le“ zu „l’“.',
    ],
    example: 'la casa – das Haus\nle livre – das Buch',
  },
  {
    match: /präsens|presente|présent|konjugation|verbform|verben/i,
    title: 'Verben im Präsens',
    short: [
      'Regelmäßige Verben folgen festen Endungen – die lernt man am besten mit Beispielen.',
      'Suche dir ein Verb und sprich die Formen laut durch.',
    ],
    deep: [
      'Spanisch: -ar → -o, -as, -a, -amos, -áis, -an; -er/-ir haben eigene Endungen.',
      'Unregelmäßige Verben wie ser, ir, tener und hacer lohnen sich als eigene Karten.',
    ],
    example: 'hablo, hablas, habla – ich spreche, du sprichst, er/sie spricht',
  },
]

function grammarAnswer(ctx: TutorContext): string {
  const topic = GRAMMAR_TOPICS.find((item) => item.match.test(ctx.message))
  if (!topic) {
    const word = allWords(ctx.lists)[0]
    const lines = [
      'Grammatik lernt sich am besten in kleinen Häppchen:',
      '• Nimm dir eine Regel pro Tag vor.',
      '• Suche dir zwei Beispielsätze aus deinem Buch.',
      '• Erkläre die Regel einmal laut mit eigenen Worten.',
      word ? `Starte zum Beispiel mit „${word.word.term}“ aus deiner Liste.` : 'Lege zuerst eine Vokabelliste an.',
    ]
    return decorate(lines.join('\n'), ctx.tone)
  }

  const lines = [`${topic.title}:`]
  lines.push(...topic.short.map((line) => `• ${line}`))
  if (ctx.difficulty.depth === 'tief') {
    lines.push('')
    lines.push('Mehr Tiefe:')
    lines.push(...topic.deep.map((line) => `• ${line}`))
  }
  lines.push('')
  lines.push('Beispiel:')
  lines.push(topic.example)
  return decorate(lines.join('\n'), ctx.tone)
}

function startQuiz(ctx: TutorContext): TutorReply {
  const entries = allWords(ctx.lists)
  if (!entries.length) {
    return {
      text: decorate(
        'Für eine Abfrage brauche ich Vokabeln. Lege eine Liste an oder scanne eine Seite ein.',
        ctx.tone,
      ),
      pending: null,
    }
  }

  const entry = entries[Math.floor(Math.random() * entries.length)]
  const direction: Direction =
    ctx.difficulty.defaultDirection === 'mixed'
      ? Math.random() < 0.5
        ? 'forward'
        : 'backward'
      : ctx.difficulty.defaultDirection
  const prompt = direction === 'forward' ? entry.word.term : entry.word.translation
  const targetLang = getLanguage(direction === 'forward' ? entry.list.targetLang : entry.list.sourceLang)

  return {
    text: decorate(
      `Kurze Abfrage: Wie heißt „${prompt}“ auf ${targetLang.name}? Schreib einfach deine Antwort.`,
      ctx.tone,
    ),
    pending: { word: entry.word, direction },
  }
}

function checkQuiz(ctx: TutorContext, pending: PendingQuiz): TutorReply {
  const expected = pending.direction === 'forward' ? pending.word.translation : pending.word.term
  const correct = checkAnswer(ctx.message, expected, ctx.difficulty.allowTypos)

  if (correct) {
    return {
      text: decorate(
        `Richtig! „${pending.word.term}“ = „${pending.word.translation}“.${
          ctx.difficulty.depth === 'einfach' ? '\n\nSuper gemacht – weiter so!' : '\n\nNoch eine Abfrage? Schreib einfach „noch eine“.'
        }`,
        ctx.tone,
      ),
      pending: null,
    }
  }

  return {
    text: decorate(
      `Nicht ganz. Richtig ist: „${expected}“.\n\nMerke: ${pending.word.term} = ${pending.word.translation}.${
        pending.word.note ? `\nHinweis: ${pending.word.note}.` : ''
      }\n\nVersuch es gleich noch einmal – schreib „noch eine“.`,
      ctx.tone,
    ),
    pending: null,
  }
}

function motivation(ctx: TutorContext): string {
  const lines: Record<ChatTone, string> = {
    freundlich: `Du musst nicht alles auf einmal schaffen. Für ${profileSummary(ctx.profile)} reichen schon 10 konzentrierte Minuten am Tag, um sicherer zu werden.`,
    motivierend: `Jede Runde zählt – auch die kurze. Du bist in Klasse ${ctx.profile.grade}, und genau dort baust du gerade dein Fundament. Mach jetzt eine kleine Runde Karteikarten, dann ist der Anfang geschafft.`,
    sachlich: 'Kurze, regelmäßige Einheiten sind effektiver als lange, seltene Sitzungen. Plane 10–15 Minuten pro Tag und wiederhole schwierige Wörter zuerst.',
    locker: 'Kein Stress: Fünf Minuten sind besser als null. Schnapp dir drei Vokabeln, dreh eine Runde und fühl dich danach besser.',
  }
  return decorate(lines[ctx.tone], ctx.tone)
}

function studyTip(ctx: TutorContext): string {
  const base = [
    ctx.difficulty.depth === 'einfach'
      ? 'Für deine Stufe funktionieren kurze Karten am besten: erst umdrehen, dann laut nachsprechen.'
      : 'Für deine Stufe lohnt sich aktives Abrufen: erst selbst antworten, dann die Karte umdrehen.',
    '• Wiederhole Wörter nach 1 Tag, nach 3 Tagen und nach einer Woche.',
    '• Nutze den Abfrage-Modus, um dich selbst zu testen – das ist wirksamer als nur Lesen.',
    ctx.difficulty.depth === 'tief'
      ? '• Verbinde neue Wörter mit einem eigenen Satz und prüfe beide Abfragerichtungen.'
      : '• Markiere schwierige Wörter und nimm sie in die nächste Runde.',
  ]
  return decorate(base.join('\n'), ctx.tone)
}

function greeting(ctx: TutorContext): string {
  return decorate(
    `Hallo! Ich bin dein Lerncoach. Ich kenne deine Listen und passe mich an ${profileSummary(ctx.profile)} an (Niveau: ${ctx.difficulty.label}).\n\nFrag mich zum Beispiel: „Erkläre mir ein Wort“, „Erkläre mir Grammatik“, „Quiz mich“ oder „Gib mir einen Lerntipp“.`,
    ctx.tone,
  )
}

const QUIZ_REQUEST = /quiz|abfrag|teste mich|prüf mich|pruef mich|noch eine|nochmal|noch mal|nächste frage/i

export function tutorReply(ctx: TutorContext): TutorReply {
  const message = ctx.message.trim()
  const lower = message.toLocaleLowerCase()

  if (!message) {
    return { text: greeting(ctx), pending: null }
  }

  if (ctx.pending) {
    return checkQuiz(ctx, ctx.pending)
  }

  if (/^(hallo|hi|hey|moin|servus|guten tag)\b/.test(lower) && message.length < 24) {
    return { text: greeting(ctx), pending: null }
  }

  if (/danke|vielen dank|dankeschön/.test(lower)) {
    return {
      text: decorate('Sehr gerne! Wenn du magst, machen wir gleich eine kurze Abfrage.', ctx.tone),
      pending: null,
    }
  }

  if (QUIZ_REQUEST.test(lower)) {
    return startQuiz(ctx)
  }

  if (/motivier|keine lust|müde|muede|schaff das nicht|aufgeben/.test(lower)) {
    return { text: motivation(ctx), pending: null }
  }

  if (
    /grammatik|grammar|regel|konjug|zeitform|artikel|plural|\bser\b|\bestar\b|passé composé|present perfect/.test(
      lower,
    )
  ) {
    return { text: grammarAnswer(ctx), pending: null }
  }

  if (/lerntipp|lern-tipp|wie lerne|methode|tipp|strategie/.test(lower)) {
    return { text: studyTip(ctx), pending: null }
  }

  const entry = findWord(ctx.lists, message)
  if (entry) {
    return { text: explainWord(entry, ctx), pending: null }
  }

  const lines = [
    'Ich arbeite mit deinen Vokabellisten und kann dir so helfen:',
    '• „Erkläre mir la casa“ – Bedeutung, Hinweis und Merkhilfe',
    '• „Erkläre mir Grammatik“ – Regeln einfach erklärt',
    '• „Quiz mich“ – ich frage dich ab',
    '• „Gib mir einen Lerntipp“ – passend zu deiner Klassenstufe',
  ]
  if (!ctx.lists.length) {
    lines.push('', 'Lege zuerst eine Liste an – dann kann ich mit deinen Vokabeln arbeiten.')
  }
  return { text: decorate(lines.join('\n'), ctx.tone), pending: null }
}

export function tutorGreeting(profile: Profile, difficulty: Difficulty, tone: ChatTone): string {
  return greeting({
    message: '',
    lists: [],
    profile,
    difficulty,
    tone,
    pending: null,
  })
}

export function tutorSuggestions(lists: WordList[]): string[] {
  const first = allWords(lists)[0]?.word
  const suggestions = ['Erkläre mir Grammatik', 'Quiz mich', 'Gib mir einen Lerntipp']
  if (first) suggestions.unshift(`Erkläre mir „${first.term}“`)
  return suggestions
}
