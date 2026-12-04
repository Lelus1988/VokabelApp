export interface OcrProgress {
  status: string
  progress: number
}

/**
 * Scales, greyscales and sharpens the photo so small print is easier for Tesseract to read.
 * Returns a data URL.
 */
async function preprocessImage(file: File | Blob, maxWidth = 2200): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(2.5, Math.max(1, maxWidth / bitmap.width))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    bitmap.close()
    throw new Error('Canvas wird von diesem Browser nicht unterstützt.')
  }

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.filter = 'grayscale(1) contrast(1.35) brightness(1.04)'
  ctx.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  return canvas.toDataURL('image/jpeg', 0.92)
}

export async function recognizeImage(
  source: File | Blob,
  ocrLanguage: string,
  onProgress: (progress: OcrProgress) => void,
): Promise<string> {
  onProgress({ status: 'Bild wird vorbereitet', progress: 0.04 })
  const prepared = await preprocessImage(source)

  onProgress({ status: 'Texterkennung wird geladen', progress: 0.1 })

  const { createWorker } = await import('tesseract.js')
  const worker = await createWorker(ocrLanguage, 1, {
    logger: (message: { status: string; progress: number }) => {
      const statusMap: Record<string, string> = {
        'loading tesseract core': 'Erkennung wird geladen',
        'initializing tesseract': 'Erkennung wird gestartet',
        'loading language traineddata': 'Sprachdaten werden geladen',
        'initializing api': 'Sprache wird eingerichtet',
        'recognizing text': 'Text wird erkannt',
      }
      onProgress({
        status: statusMap[message.status] ?? 'Bild wird verarbeitet',
        progress: 0.15 + Math.min(0.8, Math.max(0, message.progress)) * 0.8,
      })
    },
  })

  try {
    const result = await worker.recognize(prepared)
    onProgress({ status: 'Fertig', progress: 1 })
    return result.data.text ?? ''
  } finally {
    await worker.terminate().catch(() => undefined)
  }
}
