import { useEffect, type ReactNode } from 'react'
import { useStore } from '../store'
import { ACCENTS } from '../lib/theme'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { settings } = useStore()
  const { theme, accent, backgroundImage } = settings.design

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.classList.toggle('theme-custom', theme === 'custom')
    root.dataset.theme = theme

    const palette = ACCENTS[accent] ?? ACCENTS.amber
    const values = theme === 'dark' ? palette.dark : palette.light
    root.style.setProperty('--accent', values.base)
    root.style.setProperty('--accent-strong', values.strong)
    root.style.setProperty('--accent-soft', values.soft)
    root.style.setProperty('--on-accent', values.on)
    root.style.setProperty('--ring', values.ring)

    if (backgroundImage) {
      root.style.setProperty('--app-photo', `url(${JSON.stringify(backgroundImage)})`)
    } else {
      root.style.removeProperty('--app-photo')
    }

    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#16110d' : '#f6efe3')
  }, [theme, accent, backgroundImage])

  return (
    <>
      {theme === 'custom' && backgroundImage && (
        <div className="app-photo animate-fade-in" aria-hidden />
      )}
      <div className="relative z-10 min-h-screen">{children}</div>
    </>
  )
}
