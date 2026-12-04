function normalizeAnswer(value: string): string {
  return value
    .toLocaleLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[.,;:!?"„“‚()\[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** "der Hund / die Hündin" or "to go, to walk" yields several accepted answers. */
function acceptedAnswers(expected: string): string[] {
  return expected
    .split(/\s*[/;]\s*|\s+oder\s+|\s*\|\s*/i)
    .map(normalizeAnswer)
    .filter(Boolean)
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0
  if (!a.length) return b.length
  if (!b.length) return a.length
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i]
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
    }
    previous = current
  }
  return previous[b.length]
}

/** Accepts small typos so learning is not blocked by slips on longer words. */
export function checkAnswer(input: string, expected: string, allowTypos = true): boolean {
  const normalized = normalizeAnswer(input)
  if (!normalized) return false
  const accepted = acceptedAnswers(expected)
  if (accepted.includes(normalized)) return true
  if (!allowTypos) return false

  return accepted.some((candidate) => {
    if (candidate.length < 5) return false
    return levenshtein(normalized, candidate) <= (candidate.length >= 9 ? 2 : 1)
  })
}
