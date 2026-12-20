/**
 * Five looks. Each one sets every variable the stylesheet reads: the wallpaper (a base colour and three soft
 * lights the glass floats over), the glass itself, ink, and the chart colours.
 */
export type LookId = 'white' | 'snow' | 'pearl' | 'mist' | 'linen'

export interface Look {
  id: LookId
  label: string
  tone: 'light' | 'dark'
  base: string
  lights: [string, string, string]
  /** Glass fill, rim and shadow strength. */
  glass: string
  glassStrong: string
  rim: string
  edge: string
  shadow: string
  ink: string
  ink2: string
  ink3: string
  line: string
  well: string
  accent: string
  accent2: string
  accent3: string
  accent4: string
  up: string
  down: string
}

/**
 * Five minimal, near-white looks: white cards set off by a hairline and a very soft shadow, almost no colour in the
 * background, and calm chart colours. Profit is always green and loss always red.
 */
export const LOOKS: Look[] = [
  {
    id: 'white',
    label: 'Pure White',
    tone: 'light',
    base: '#FFFFFF',
    lights: ['#FFFFFF', '#FFFFFF', '#FFFFFF'],
    glass: 'rgba(255, 255, 255, 0.94)',
    glassStrong: 'rgba(255, 255, 255, 0.97)',
    rim: 'rgba(29, 29, 31, 0.07)',
    edge: 'rgba(255, 255, 255, 1)',
    shadow: 'rgba(29, 29, 31, 0.07)',
    ink: '#1D1D1F',
    ink2: 'rgba(29, 29, 31, 0.62)',
    ink3: 'rgba(29, 29, 31, 0.42)',
    line: 'rgba(29, 29, 31, 0.07)',
    well: 'rgba(29, 29, 31, 0.045)',
    accent: '#0071E3',
    accent2: '#30A2E8',
    accent3: '#A35BD6',
    accent4: '#F0950A',
    up: '#28A745',
    down: '#E5383B',
  },
  {
    id: 'snow',
    label: 'Snow',
    tone: 'light',
    base: '#F5F5F7',
    lights: ['#F5F5F7', '#F5F5F7', '#F5F5F7'],
    glass: 'rgba(255, 255, 255, 0.94)',
    glassStrong: 'rgba(255, 255, 255, 0.97)',
    rim: 'rgba(29, 29, 31, 0.07)',
    edge: 'rgba(255, 255, 255, 1)',
    shadow: 'rgba(29, 29, 31, 0.07)',
    ink: '#1D1D1F',
    ink2: 'rgba(29, 29, 31, 0.62)',
    ink3: 'rgba(29, 29, 31, 0.42)',
    line: 'rgba(29, 29, 31, 0.07)',
    well: 'rgba(29, 29, 31, 0.045)',
    accent: '#0071E3',
    accent2: '#30A2E8',
    accent3: '#A35BD6',
    accent4: '#F0950A',
    up: '#28A745',
    down: '#E5383B',
  },
  {
    id: 'pearl',
    label: 'Pearl',
    tone: 'light',
    base: '#FAF8F5',
    lights: ['#F7F1EA', '#FAF8F5', '#F4EEF2'],
    glass: 'rgba(255, 255, 255, 0.94)',
    glassStrong: 'rgba(255, 255, 255, 0.97)',
    rim: 'rgba(29, 29, 31, 0.07)',
    edge: 'rgba(255, 255, 255, 1)',
    shadow: 'rgba(29, 29, 31, 0.07)',
    ink: '#1D1D1F',
    ink2: 'rgba(29, 29, 31, 0.62)',
    ink3: 'rgba(29, 29, 31, 0.42)',
    line: 'rgba(29, 29, 31, 0.07)',
    well: 'rgba(29, 29, 31, 0.045)',
    accent: '#1D1D1F',
    accent2: '#4A7BD0',
    accent3: '#9A7B5B',
    accent4: '#D9822B',
    up: '#28A745',
    down: '#E5383B',
  },
  {
    id: 'mist',
    label: 'Mist',
    tone: 'light',
    base: '#F3F5F8',
    lights: ['#EAF0FA', '#F3F5F8', '#EEF0F8'],
    glass: 'rgba(255, 255, 255, 0.94)',
    glassStrong: 'rgba(255, 255, 255, 0.97)',
    rim: 'rgba(20, 26, 42, 0.07)',
    edge: 'rgba(255, 255, 255, 1)',
    shadow: 'rgba(20, 26, 42, 0.07)',
    ink: '#141A2A',
    ink2: 'rgba(20, 26, 42, 0.62)',
    ink3: 'rgba(20, 26, 42, 0.42)',
    line: 'rgba(20, 26, 42, 0.07)',
    well: 'rgba(20, 26, 42, 0.045)',
    accent: '#3B5BDB',
    accent2: '#3FA1E0',
    accent3: '#8C6BE8',
    accent4: '#EE9A1E',
    up: '#28A745',
    down: '#E5383B',
  },
  {
    id: 'linen',
    label: 'Linen',
    tone: 'light',
    base: '#F4F4F1',
    lights: ['#ECF1EC', '#F4F4F1', '#F1EFEA'],
    glass: 'rgba(255, 255, 255, 0.94)',
    glassStrong: 'rgba(255, 255, 255, 0.97)',
    rim: 'rgba(28, 33, 31, 0.07)',
    edge: 'rgba(255, 255, 255, 1)',
    shadow: 'rgba(28, 33, 31, 0.07)',
    ink: '#1C211F',
    ink2: 'rgba(28, 33, 31, 0.62)',
    ink3: 'rgba(28, 33, 31, 0.42)',
    line: 'rgba(28, 33, 31, 0.07)',
    well: 'rgba(28, 33, 31, 0.045)',
    accent: '#2F6F5E',
    accent2: '#4A8FA0',
    accent3: '#A0805A',
    accent4: '#CF9235',
    up: '#28A745',
    down: '#E5383B',
  },
]

export const lookById = (id: string | undefined) => LOOKS.find((l) => l.id === id) ?? LOOKS[0]

/** The look as CSS variables on the root. */
export function lookVars(l: Look): Record<string, string> {
  return {
    '--wa-base': l.base,
    '--wa-l1': l.lights[0],
    '--wa-l2': l.lights[1],
    '--wa-l3': l.lights[2],
    '--wa-glass': l.glass,
    '--wa-glass-strong': l.glassStrong,
    '--wa-rim': l.rim,
    '--wa-edge': l.edge,
    '--wa-shadow': l.shadow,
    '--wa-ink': l.ink,
    '--wa-ink2': l.ink2,
    '--wa-ink3': l.ink3,
    '--wa-line': l.line,
    '--wa-well': l.well,
    '--wa-accent': l.accent,
    '--wa-accent2': l.accent2,
    '--wa-accent3': l.accent3,
    '--wa-accent4': l.accent4,
    '--wa-up': l.up,
    '--wa-down': l.down,
  }
}
