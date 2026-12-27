import type { PageId } from './data'

/**
 * The page body is 1160 × 698. Every section is laid out with the same nine slabs: pane i of one page
 * becomes pane i of the next, so changing section moves and resizes the cards instead of swapping pages.
 * A pane a page does not use (null) shrinks away where it stands.
 */
export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export const BODY = { w: 1160, h: 698 }
export const PANES = 9
const G = 14
const TILE = (BODY.w - 3 * G) / 4 // 279.5
const col = (i: number) => i * (TILE + G)
const tiles = (h: number): Rect[] => [0, 1, 2, 3].map((i) => ({ x: col(i), y: 0, w: TILE, h }))

export const LAYOUTS: Record<PageId, (Rect | null)[]> = {
  home: [
    ...tiles(118),
    { x: 0, y: 132, w: 740, h: 306 }, // revenue trend
    { x: 754, y: 132, w: 406, h: 306 }, // today
    { x: 0, y: 452, w: 520, h: 246 }, // recent orders
    { x: 534, y: 452, w: 300, h: 246 }, // regions
    { x: 848, y: 452, w: 312, h: 246 }, // AI usage
  ],
  users: [
    ...tiles(118),
    { x: 0, y: 132, w: 796, h: 352 }, // heat map
    { x: 810, y: 132, w: 350, h: 352 }, // countries
    { x: 0, y: 498, w: 452, h: 200 }, // sign-ups
    { x: 466, y: 498, w: 286, h: 200 }, // devices
    { x: 766, y: 498, w: 394, h: 200 }, // cohorts
  ],
  finance: [
    { x: 814, y: 0, w: 166, h: 188 },
    { x: 994, y: 0, w: 166, h: 188 },
    { x: 814, y: 202, w: 166, h: 188 },
    { x: 994, y: 202, w: 166, h: 188 },
    { x: 0, y: 0, w: 800, h: 390 }, // revenue vs expenses
    { x: 820, y: 404, w: 340, h: 294 }, // unit economics
    { x: 0, y: 404, w: 372, h: 294 }, // where the money goes
    { x: 386, y: 404, w: 420, h: 294 }, // AI cost by model
    null,
  ],
  products: [
    ...tiles(352),
    { x: 0, y: 366, w: 540, h: 332 }, // units by product
    { x: 554, y: 366, w: 330, h: 332 }, // inventory
    { x: 898, y: 366, w: 262, h: 332 }, // ratings & returns
    null,
    null,
  ],
  orders: [
    ...tiles(118),
    { x: 0, y: 132, w: 796, h: 322 }, // shipping map
    { x: 810, y: 132, w: 350, h: 322 }, // hours
    { x: 0, y: 468, w: 520, h: 230 }, // flow
    { x: 534, y: 468, w: 312, h: 230 }, // delivery time
    { x: 860, y: 468, w: 300, h: 230 }, // payments
  ],
  reports: [
    ...tiles(118).map((r) => ({ ...r, y: 580 })),
    { x: 0, y: 0, w: 560, h: 318 }, // forecast
    { x: 574, y: 0, w: 286, h: 318 }, // year goal
    { x: 874, y: 0, w: 286, h: 318 }, // scorecard
    { x: 0, y: 332, w: 700, h: 234 }, // calendar
    { x: 714, y: 332, w: 446, h: 234 }, // revenue mix
  ],
  marketing: [
    { x: 0, y: 0, w: 182, h: 188 },
    { x: 196, y: 0, w: 182, h: 188 },
    { x: 0, y: 202, w: 182, h: 188 },
    { x: 196, y: 202, w: 182, h: 188 },
    { x: 392, y: 0, w: 376, h: 390 }, // globe
    { x: 782, y: 0, w: 378, h: 390 }, // funnel
    { x: 0, y: 404, w: 520, h: 294 }, // traffic
    { x: 534, y: 404, w: 300, h: 294 }, // campaigns
    { x: 848, y: 404, w: 312, h: 294 }, // post times
  ],
  messages: [
    ...[0, 1, 2, 3].map((i) => ({ x: 414 + i * 190, y: 0, w: 176, h: 188 })),
    { x: 0, y: 0, w: 400, h: 698 }, // inbox
    { x: 414, y: 202, w: 746, h: 236 }, // channels by hour
    { x: 414, y: 452, w: 366, h: 246 }, // mood
    { x: 794, y: 452, w: 366, h: 246 }, // topics
    null,
  ],
  support: [
    { x: 782, y: 0, w: 182, h: 188 },
    { x: 978, y: 0, w: 182, h: 188 },
    { x: 782, y: 202, w: 182, h: 188 },
    { x: 978, y: 202, w: 182, h: 188 },
    { x: 0, y: 0, w: 768, h: 390 }, // follow the sun
    { x: 0, y: 404, w: 286, h: 294 }, // satisfaction
    { x: 300, y: 404, w: 468, h: 294 }, // queue against the clock
    { x: 782, y: 404, w: 378, h: 294 }, // team
    null,
  ],
  integrations: [
    ...tiles(118),
    { x: 0, y: 132, w: 500, h: 566 }, // connected apps
    { x: 514, y: 132, w: 380, h: 250 }, // response time
    { x: 514, y: 396, w: 380, h: 302 }, // uptime
    { x: 908, y: 396, w: 252, h: 302 }, // webhooks
    { x: 908, y: 132, w: 252, h: 250 }, // plan
  ],
}

/** The one sheet the page opens from: every pane starts as the whole body. */
export const SHEET: Rect = { x: 0, y: 0, w: BODY.w, h: BODY.h }

/** Pace-1 choreography of a change of section, in seconds. */
export const MOVE = {
  out: 0.16, // old contents fade
  start: 0.05, // panes start moving
  travel: 0.72, // each pane's journey
  stagger: 0.016,
  /** Moves the instant the section is clicked and settles softly (an in-out ease sat still for a third of its time). */
  ease: 'expo.out',
  /**
   * When pane i's contents begin to arrive, counted from the swap: once the pane has covered ~97 % of its journey
   * (expo.out gets there at half its time), so a card never fades in on a slab that is still travelling.
   */
  arrive: (i: number) => MOVE.start + MOVE.travel * 0.5 + i * MOVE.stagger - MOVE.out,
}
