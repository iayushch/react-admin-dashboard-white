/**
 * Two themes, light and dark. Each is one surface colour, from which the text, accent, shadows and edges are worked out,
 * plus the five extra hues the charts need.
 */
export type LookId = 'light' | 'dark'

export interface Look {
  id: LookId
  surface: string
  /** Second to sixth chart colours (the first is the accent, taken from the surface). */
  chart: [string, string, string, string, string]
}

export const LOOKS: Record<LookId, Look> = {
  light: { id: 'light', surface: 'oklch(0.92 0.005 250)', chart: ['oklch(0.63 0.11 195)', 'oklch(0.6 0.19 350)', 'oklch(0.7 0.15 65)', 'oklch(0.56 0.17 300)', 'oklch(0.66 0.14 140)'] },
  dark: { id: 'dark', surface: 'oklch(0.25 0.02 250)', chart: ['oklch(0.8 0.12 195)', 'oklch(0.7 0.18 350)', 'oklch(0.82 0.15 78)', 'oklch(0.72 0.15 300)', 'oklch(0.8 0.15 140)'] },
}

/** Lightness, chroma and hue apart: a change of theme fades the three numbers, so a near-grey never loses its hue on the way. */
const surfaceVars = (surface: string) => {
  const [l, c, h] = surface.match(/[\d.]+/g)!
  return { '--an-l': l, '--an-c': c, '--an-h': h }
}

/** The theme as CSS variables on the root. */
export const lookVars = (l: Look): Record<string, string> => ({
  ...surfaceVars(l.surface),
  '--an-accent2': l.chart[0],
  '--an-accent3': l.chart[1],
  '--an-accent4': l.chart[2],
  '--an-accent5': l.chart[3],
  '--an-accent6': l.chart[4],
})
