export interface Language {
  code: string
  name: string
  flag: string
}

export const LANGUAGES: Language[] = [
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'en', name: 'Englisch', flag: '🇬🇧' },
  { code: 'es', name: 'Spanisch', flag: '🇪🇸' },
  { code: 'fr', name: 'Französisch', flag: '🇫🇷' },
  { code: 'it', name: 'Italienisch', flag: '🇮🇹' },
  { code: 'pt', name: 'Portugiesisch', flag: '🇵🇹' },
  { code: 'nl', name: 'Niederländisch', flag: '🇳🇱' },
  { code: 'sv', name: 'Schwedisch', flag: '🇸🇪' },
  { code: 'pl', name: 'Polnisch', flag: '🇵🇱' },
  { code: 'ru', name: 'Russisch', flag: '🇷🇺' },
  { code: 'tr', name: 'Türkisch', flag: '🇹🇷' },
  { code: 'el', name: 'Griechisch', flag: '🇬🇷' },
  { code: 'la', name: 'Latein', flag: '🏛️' },
  { code: 'ja', name: 'Japanisch', flag: '🇯🇵' },
  { code: 'zh', name: 'Chinesisch', flag: '🇨🇳' },
  { code: 'ar', name: 'Arabisch', flag: '🇸🇦' },
]

const byCode = new Map(LANGUAGES.map((language) => [language.code, language]))

export function getLanguage(code: string): Language {
  return byCode.get(code) ?? { code, name: code.toUpperCase(), flag: '🌐' }
}


export const OCR_LANGUAGES = [
  { value: 'deu+eng', label: 'Deutsch + Englisch' },
  { value: 'eng', label: 'Englisch' },
  { value: 'spa', label: 'Spanisch' },
  { value: 'fra', label: 'Französisch' },
  { value: 'ita', label: 'Italienisch' },
  { value: 'por', label: 'Portugiesisch' },
  { value: 'nld', label: 'Niederländisch' },
  { value: 'pol', label: 'Polnisch' },
  { value: 'rus', label: 'Russisch' },
  { value: 'tur', label: 'Türkisch' },
]
