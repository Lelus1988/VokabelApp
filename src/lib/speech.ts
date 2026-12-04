const LOCALES: Record<string, string> = {
  de: 'de-DE',
  en: 'en-US',
  es: 'es-ES',
  fr: 'fr-FR',
  it: 'it-IT',
  pt: 'pt-PT',
  nl: 'nl-NL',
  sv: 'sv-SE',
  pl: 'pl-PL',
  ru: 'ru-RU',
  tr: 'tr-TR',
  el: 'el-GR',
  la: 'it-IT',
  ja: 'ja-JP',
  zh: 'zh-CN',
  ar: 'ar-SA',
}

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function speak(text: string, lang = 'en'): boolean {
  const value = text.trim()
  if (!value || !speechSupported()) return false
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(value)
  utterance.lang = LOCALES[lang] ?? lang
  utterance.rate = 0.92
  utterance.pitch = 1
  window.speechSynthesis.speak(utterance)
  return true
}

export function speakSequence(items: Array<{ text: string; lang: string }>): boolean {
  if (!speechSupported()) return false
  const entries = items.filter((item) => item.text.trim())
  if (!entries.length) return false
  window.speechSynthesis.cancel()
  for (const item of entries) {
    const utterance = new SpeechSynthesisUtterance(item.text.trim())
    utterance.lang = LOCALES[item.lang] ?? item.lang
    utterance.rate = 0.92
    window.speechSynthesis.speak(utterance)
  }
  return true
}

export function stopSpeaking(): void {
  if (speechSupported()) window.speechSynthesis.cancel()
}
