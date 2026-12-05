import type { DeviceChoice, DeviceKind } from '../types'

export interface DeviceInfo {
  kind: DeviceKind
  os: 'ios' | 'android' | 'windows' | 'macos' | 'linux' | 'other'
  label: string
  dndSteps: string[]
}

/**
 * Best-effort device detection. Touch-capable narrow screens count as phones
 * even when the browser hides the mobile marker in its user agent.
 */
export function detectDeviceKind(): DeviceKind {
  if (typeof window === 'undefined') return 'pc'

  const ua = navigator.userAgent
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const width = window.innerWidth || 0

  if (/iPad|Tablet|PlayBook|Silk/i.test(ua)) return 'tablet'
  if (/Android/i.test(ua)) return /Mobile/i.test(ua) ? 'handy' : 'tablet'
  if (/iPhone|iPod|Windows Phone|IEMobile|Mobile/i.test(ua)) return 'handy'
  if (coarse) return width > 0 && width < 720 ? 'handy' : 'tablet'
  return 'pc'
}

/** The learner's choice wins; 'auto' falls back to the detected device. */
export function resolveDeviceKind(choice: DeviceChoice): DeviceKind {
  return choice === 'auto' ? detectDeviceKind() : choice
}

export function deviceLabel(kind: DeviceKind): string {
  return kind === 'handy' ? 'Handy' : kind === 'tablet' ? 'Tablet' : 'Computer'
}

/** Best-effort device detection; a web app cannot toggle system focus modes itself. */
export function detectDevice(): DeviceInfo {
  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent
  const kind = detectDeviceKind()

  const os: DeviceInfo['os'] = /iPhone|iPad|iPod/i.test(ua)
    ? 'ios'
    : /Android/i.test(ua)
      ? 'android'
      : /Windows/i.test(ua)
        ? 'windows'
        : /Macintosh|Mac OS X/i.test(ua)
          ? 'macos'
          : /Linux/i.test(ua)
            ? 'linux'
            : 'other'

  const dndByOs: Record<DeviceInfo['os'], string[]> = {
    ios: [
      'Kontrollzentrum öffnen (von oben rechts nach unten wischen)',
      'Fokus → „Nicht stören“ auswählen',
      'Optional: Unter Einstellungen → Fokus einen Lernmodus einrichten',
    ],
    android: [
      'Schnelleinstellungen öffnen (von oben nach unten wischen)',
      '„Nicht stören“ antippen',
      'Optional: Digitales Wohlbefinden → Fokusmodus starten',
    ],
    windows: [
      'Einstellungen → System → Benachrichtigungen öffnen',
      '„Benachrichtigungen“ bzw. „Nicht stören“ aktivieren',
      'Optional: Uhr-App → Fokus-Sitzung starten',
    ],
    macos: [
      'Kontrollzentrum in der Menüleiste öffnen',
      '„Nicht stören“ aktivieren',
      'Optional: Fokus „Lernen“ mit Zeitplan anlegen',
    ],
    linux: [
      'Benachrichtigungseinstellungen des Desktops öffnen',
      '„Nicht stören“ bzw. „Bitte nicht stören“ aktivieren',
      'Optional: Benachrichtigungen für die Lernzeit pausieren',
    ],
    other: [
      'Die Systemeinstellungen deines Geräts öffnen',
      'Benachrichtigungen pausieren oder „Nicht stören“ aktivieren',
    ],
  }

  const label =
    kind === 'handy'
      ? `Handy erkannt${os === 'ios' ? ' (iOS)' : os === 'android' ? ' (Android)' : ''}`
      : kind === 'tablet'
        ? `Tablet erkannt${os === 'ios' ? ' (iPadOS)' : ''}`
        : `Computer erkannt${
            os === 'windows' ? ' (Windows)' : os === 'macos' ? ' (macOS)' : os === 'linux' ? ' (Linux)' : ''
          }`

  return { kind, os, label, dndSteps: dndByOs[os] }
}
