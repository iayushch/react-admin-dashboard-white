/**
 * Seven looks. The theme works everything out from one surface colour (text, accent, shadows, edges), so a look is that
 * colour plus the five extra hues the charts need. The first two are the theme's own light and dark surfaces. The last one, Abyss, is another material: dark glass over blue light (abyss.css).
 */
export type LookId = 'porcelain' | 'midnight' | 'sand' | 'sage' | 'lilac' | 'graphite' | 'abyss'

export interface Look {
  id: LookId
  label: string
  tone: 'light' | 'dark'
  surface: string
  /** What the page is made of; soft clay unless said otherwise. */
  skin?: 'glass'
  /** Second to sixth chart colours (the first is the accent, taken from the surface). */
  chart: [string, string, string, string, string]
}

export const LOOKS: Look[] = [
  { id: 'porcelain', label: 'Porcelain', tone: 'light', surface: 'oklch(0.92 0.005 250)', chart: ['oklch(0.63 0.11 195)', 'oklch(0.6 0.19 350)', 'oklch(0.7 0.15 65)', 'oklch(0.56 0.17 300)', 'oklch(0.66 0.14 140)'] },
  { id: 'midnight', label: 'Midnight', tone: 'dark', surface: 'oklch(0.25 0.02 250)', chart: ['oklch(0.8 0.12 195)', 'oklch(0.7 0.18 350)', 'oklch(0.82 0.15 78)', 'oklch(0.72 0.15 300)', 'oklch(0.8 0.15 140)'] },
  { id: 'sand', label: 'Sand', tone: 'light', surface: 'oklch(0.915 0.018 60)', chart: ['oklch(0.6 0.1 200)', 'oklch(0.55 0.16 310)', 'oklch(0.72 0.14 88)', 'oklch(0.6 0.17 20)', 'oklch(0.6 0.11 145)'] },
  { id: 'sage', label: 'Sage', tone: 'light', surface: 'oklch(0.905 0.022 165)', chart: ['oklch(0.58 0.14 255)', 'oklch(0.62 0.17 25)', 'oklch(0.7 0.14 75)', 'oklch(0.58 0.16 305)', 'oklch(0.66 0.1 205)'] },
  { id: 'lilac', label: 'Lilac', tone: 'light', surface: 'oklch(0.905 0.025 295)', chart: ['oklch(0.62 0.12 215)', 'oklch(0.6 0.2 355)', 'oklch(0.7 0.15 65)', 'oklch(0.62 0.13 155)', 'oklch(0.58 0.15 255)'] },
  { id: 'graphite', label: 'Graphite', tone: 'dark', surface: 'oklch(0.29 0.006 55)', chart: ['oklch(0.8 0.1 205)', 'oklch(0.7 0.17 0)', 'oklch(0.85 0.14 92)', 'oklch(0.72 0.13 300)', 'oklch(0.78 0.13 145)'] },
  { id: 'abyss', label: 'Abyss', tone: 'dark', skin: 'glass', surface: 'oklch(0.2 0.045 255)', chart: ['#74e0d8', '#a3a8ff', '#eef4ff', '#3f86f0', '#f0bd92'] },
]

export const lookById = (id: string | undefined) => LOOKS.find((l) => l.id === id) ?? LOOKS[0]

/** Lightness, chroma and hue apart: a change of look fades the three numbers, so a near-grey never loses its hue on the way. */
const surfaceVars = (surface: string) => {
  const [l, c, h] = surface.match(/[\d.]+/g)!
  return { '--an-l': l, '--an-c': c, '--an-h': h }
}

/** The look as CSS variables on the root. */
export const lookVars = (l: Look): Record<string, string> => ({
  ...surfaceVars(l.surface),
  '--an-accent2': l.chart[0],
  '--an-accent3': l.chart[1],
  '--an-accent4': l.chart[2],
  '--an-accent5': l.chart[3],
  '--an-accent6': l.chart[4],
})
