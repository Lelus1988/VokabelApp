import { getDifficulty, type Level } from './difficulty'
import { uid } from './id'
import { getLanguage } from './languages'
import type { Profile, SchoolType, WordList } from '../types'

type StarterWord = [term: string, translation: string, note?: string]

const PACKS: Record<string, Record<Level, StarterWord[]>> = {
  en: {
    leicht: [
      ['house', 'das Haus', 'Nomen · Plural: houses'],
      ['school', 'die Schule'],
      ['friend', 'der Freund / die Freundin'],
      ['dog', 'der Hund'],
      ['to play', 'spielen', 'Verb'],
      ['apple', 'der Apfel'],
      ['family', 'die Familie'],
      ['book', 'das Buch'],
      ['to read', 'lesen', 'Verb'],
      ['nice', 'nett / schön', 'Adjektiv'],
    ],
    mittel: [
      ['environment', 'die Umwelt', 'Nomen'],
      ['to achieve', 'erreichen', 'Verb'],
      ['decision', 'die Entscheidung'],
      ['responsibility', 'die Verantwortung'],
      ['to improve', 'verbessern', 'Verb'],
      ['opinion', 'die Meinung'],
      ['although', 'obwohl', 'Konjunktion'],
      ['competition', 'der Wettbewerb'],
      ['to borrow', 'ausleihen', 'Verb'],
      ['reliable', 'zuverlässig', 'Adjektiv'],
    ],
    anspruchsvoll: [
      ['to imply', 'andeuten / implizieren', 'Verb'],
      ['ambiguous', 'mehrdeutig', 'Adjektiv'],
      ['sustainable', 'nachhaltig', 'Adjektiv'],
      ['to undermine', 'untergraben / schwächen', 'Verb'],
      ['inevitably', 'unvermeidlich', 'Adverb'],
      ['comprehensive', 'umfassend', 'Adjektiv'],
      ['to advocate', 'befürworten', 'Verb'],
      ['resilience', 'die Widerstandskraft / Resilienz'],
      ['discrepancy', 'die Diskrepanz / Abweichung'],
      ['sophisticated', 'anspruchsvoll / ausgefeilt', 'Adjektiv'],
    ],
  },
  es: {
    leicht: [
      ['la casa', 'das Haus', 'Nomen, feminin'],
      ['el perro', 'der Hund', 'Nomen, maskulin'],
      ['la escuela', 'die Schule'],
      ['el libro', 'das Buch'],
      ['comer', 'essen', 'Verb'],
      ['beber', 'trinken', 'Verb'],
      ['grande', 'groß', 'Adjektiv'],
      ['pequeño', 'klein', 'Adjektiv'],
      ['la familia', 'die Familie'],
      ['jugar', 'spielen', 'Verb'],
    ],
    mittel: [
      ['el medio ambiente', 'die Umwelt'],
      ['la decisión', 'die Entscheidung'],
      ['mejorar', 'verbessern', 'Verb'],
      ['la opinión', 'die Meinung'],
      ['aunque', 'obwohl', 'Konjunktion'],
      ['el desarrollo', 'die Entwicklung'],
      ['recordar', 'sich erinnern', 'Verb'],
      ['el esfuerzo', 'die Anstrengung'],
      ['la experiencia', 'die Erfahrung'],
      ['conseguir', 'erreichen / bekommen', 'Verb'],
    ],
    anspruchsvoll: [
      ['la discrepancia', 'die Diskrepanz'],
      ['cuestionar', 'infrage stellen', 'Verb'],
      ['sostenible', 'nachhaltig', 'Adjektiv'],
      ['el ámbito', 'der Bereich / das Umfeld'],
      ['plantear', 'darlegen / vorschlagen', 'Verb'],
      ['la resiliencia', 'die Widerstandskraft'],
      ['el deterioro', 'der Verfall / die Verschlechterung'],
      ['imprescindible', 'unverzichtbar', 'Adjektiv'],
      ['la repercusión', 'die Auswirkung'],
      ['optimizar', 'optimieren', 'Verb'],
    ],
  },
  fr: {
    leicht: [
      ['la maison', 'das Haus', 'Nomen, feminin'],
      ['le chien', 'der Hund'],
      ["l'école", 'die Schule'],
      ['le livre', 'das Buch'],
      ['manger', 'essen', 'Verb'],
      ['jouer', 'spielen', 'Verb'],
      ['grand', 'groß', 'Adjektiv'],
      ['petit', 'klein', 'Adjektiv'],
      ['la famille', 'die Familie'],
      ["l'ami", 'der Freund'],
    ],
    mittel: [
      ["l'environnement", 'die Umwelt'],
      ['la décision', 'die Entscheidung'],
      ['améliorer', 'verbessern', 'Verb'],
      ["l'opinion", 'die Meinung'],
      ['bien que', 'obwohl', 'Konjunktion'],
      ['le développement', 'die Entwicklung'],
      ['se souvenir', 'sich erinnern', 'Verb'],
      ["l'effort", 'die Anstrengung'],
      ["l'expérience", 'die Erfahrung'],
      ['réussir', 'erreichen / gelingen', 'Verb'],
    ],
    anspruchsvoll: [
      ['la divergence', 'die Diskrepanz / Abweichung'],
      ['remettre en question', 'infrage stellen', 'Verb'],
      ['durable', 'nachhaltig', 'Adjektiv'],
      ['le domaine', 'der Bereich'],
      ['exposer', 'darlegen', 'Verb'],
      ['la résilience', 'die Widerstandskraft'],
      ['la détérioration', 'der Verfall'],
      ['indispensable', 'unverzichtbar', 'Adjektiv'],
      ['la répercussion', 'die Auswirkung'],
      ['optimiser', 'optimieren', 'Verb'],
    ],
  },
}

const LEVEL_SUFFIX: Record<Level, string> = {
  leicht: 'Einstieg',
  mittel: 'Aufbau',
  anspruchsvoll: 'Vertiefung',
}

/** Starter vocabulary that matches the learner's grade, school form and languages. */
export function buildStarterLists(input: {
  grade: number
  schoolType: SchoolType
  languages: string[]
}): WordList[] {
  const profile: Profile = {
    onboarded: true,
    name: '',
    device: 'auto',
    grade: input.grade,
    schoolType: input.schoolType,
    languages: input.languages,
  }
  const { level } = getDifficulty(profile, { answered: 0, correct: 0, daily: {} })

  return input.languages.map((code) => {
    const language = getLanguage(code)
    const words = PACKS[code]?.[level] ?? []
    return {
      id: uid('list'),
      name: `${language.name} · Klasse ${input.grade} (${LEVEL_SUFFIX[level]})`,
      sourceLang: code,
      targetLang: 'de',
      words: words.map(([term, translation, note]) => ({
        id: uid('word'),
        term,
        translation,
        note,
      })),
    }
  })
}
