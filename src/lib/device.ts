export interface DeviceInfo {
  kind: 'handy' | 'tablet' | 'pc'
  os: 'ios' | 'android' | 'windows' | 'macos' | 'linux' | 'other'
  label: string
  dndSteps: string[]
}

/** Best-effort device detection; a web app cannot toggle system focus modes itself. */
export function detectDevice(): DeviceInfo {
  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua)
  const tablet = /iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))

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

  const kind: DeviceInfo['kind'] = tablet ? 'tablet' : mobile ? 'handy' : 'pc'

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
