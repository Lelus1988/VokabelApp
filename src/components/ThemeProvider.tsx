import { useEffect, useState, type ReactNode } from 'react'
import { useStore } from '../store'
import { ACCENTS } from '../lib/theme'
import { detectDeviceKind } from '../lib/device'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { settings } = useStore()
  const { theme, accent, backgroundImage } = settings.design
  const { device } = settings.profile
  const { motion } = settings
  const [autoKind, setAutoKind] = useState(detectDeviceKind)

  // In automatic mode the layout follows rotations and window resizes.
  useEffect(() => {
    if (device !== 'auto') return
    const update = () => setAutoKind(detectDeviceKind())
    update()
    window.addEventListener('resize', update)
    window.addEventListener('orientationchange', update)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('orientationchange', update)
    }
  }, [device])

  const deviceKind = device === 'auto' ? autoKind : device

  useEffect(() => {
    document.documentElement.dataset.device = deviceKind
  }, [deviceKind])

  useEffect(() => {
    document.documentElement.dataset.motion = motion
  }, [motion])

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
      <div className="app-screen relative z-10">{children}</div>
    </>
  )
}
