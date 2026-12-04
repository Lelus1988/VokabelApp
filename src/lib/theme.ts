import type { AccentKey } from '../types'

interface AccentValues {
  base: string
  strong: string
  soft: string
  on: string
  ring: string
}

export interface AccentPalette {
  label: string
  swatch: string
  light: AccentValues
  dark: AccentValues
}

export const ACCENTS: Record<AccentKey, AccentPalette> = {
  indigo: {
    label: 'Indigo',
    swatch: '#4f46e5',
    light: {
      base: '#4f46e5',
      strong: '#7c3aed',
      soft: '#eef2ff',
      on: '#ffffff',
      ring: 'rgba(79, 70, 229, 0.18)',
    },
    dark: {
      base: '#818cf8',
      strong: '#a78bfa',
      soft: 'rgba(129, 140, 248, 0.16)',
      on: '#0a1020',
      ring: 'rgba(129, 140, 248, 0.28)',
    },
  },
  violet: {
    label: 'Violett',
    swatch: '#7c3aed',
    light: {
      base: '#7c3aed',
      strong: '#c026d3',
      soft: '#f5f3ff',
      on: '#ffffff',
      ring: 'rgba(124, 58, 237, 0.18)',
    },
    dark: {
      base: '#a78bfa',
      strong: '#d8b4fe',
      soft: 'rgba(167, 139, 250, 0.16)',
      on: '#0a1020',
      ring: 'rgba(167, 139, 250, 0.28)',
    },
  },
  emerald: {
    label: 'Emerald',
    swatch: '#059669',
    light: {
      base: '#047857',
      strong: '#0f766e',
      soft: '#ecfdf5',
      on: '#ffffff',
      ring: 'rgba(4, 120, 87, 0.2)',
    },
    dark: {
      base: '#34d399',
      strong: '#5eead4',
      soft: 'rgba(52, 211, 153, 0.16)',
      on: '#04120d',
      ring: 'rgba(52, 211, 153, 0.28)',
    },
  },
  sky: {
    label: 'Himmelblau',
    swatch: '#0284c7',
    light: {
      base: '#0369a1',
      strong: '#4f46e5',
      soft: '#e0f2fe',
      on: '#ffffff',
      ring: 'rgba(3, 105, 161, 0.2)',
    },
    dark: {
      base: '#38bdf8',
      strong: '#818cf8',
      soft: 'rgba(56, 189, 248, 0.16)',
      on: '#04121c',
      ring: 'rgba(56, 189, 248, 0.28)',
    },
  },
  rose: {
    label: 'Rosé',
    swatch: '#e11d48',
    light: {
      base: '#e11d48',
      strong: '#db2777',
      soft: '#fff1f2',
      on: '#ffffff',
      ring: 'rgba(225, 29, 72, 0.18)',
    },
    dark: {
      base: '#fb7185',
      strong: '#f472b6',
      soft: 'rgba(251, 113, 133, 0.16)',
      on: '#170407',
      ring: 'rgba(251, 113, 133, 0.28)',
    },
  },
  amber: {
    label: 'Orange',
    swatch: '#c2460a',
    light: {
      base: '#b84304',
      strong: '#963203',
      soft: '#ffe9da',
      on: '#ffffff',
      ring: 'rgba(184, 67, 4, 0.22)',
    },
    dark: {
      base: '#ff9a62',
      strong: '#ffb085',
      soft: 'rgba(255, 154, 98, 0.16)',
      on: '#281107',
      ring: 'rgba(255, 154, 98, 0.28)',
    },
  },
}
