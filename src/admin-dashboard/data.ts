/**
 * Every figure on the dashboard, from one place so they agree: revenue = subscriptions + devices, cost per user =
 * expenses / active users, the four products' units × prices = device revenue, and so on.
 */
import buds from './assets/product-buds.webp'
import ring from './assets/product-ring.webp'
import orb from './assets/product-orb.webp'
import lens from './assets/product-lens.webp'
import maya from './assets/portrait-maya.webp'
import aisha from './assets/portrait-aisha.webp'
import noah from './assets/portrait-noah.webp'
import aarav from './assets/portrait-aarav.webp'
import lena from './assets/portrait-lena.webp'
import rafael from './assets/portrait-rafael.webp'
import kenji from './assets/portrait-kenji.webp'
import priya from './assets/portrait-priya.webp'
import grace from './assets/portrait-grace.webp'
import zara from './assets/portrait-zara.webp'
import boss from './assets/portrait-boss.webp'

export type PageId = 'home' | 'users' | 'finance' | 'products' | 'orders' | 'reports' | 'marketing' | 'messages' | 'support' | 'integrations'

/* ───────────── money, by month (thousands of dollars) ───────────── */

export const MONTHS = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']
export const MONTH_YEARS = MONTHS.map((m, i) => `${m} ${i < 7 ? 2025 : 2026}`)
export const REVENUE = [520, 600, 700, 820, 1000, 1190, 1060, 960, 1000, 1150, 1260, 1380, 1540, 1720, 1860, 1980, 2164, 2412]
export const EXPENSE = [860, 900, 880, 840, 800, 830, 900, 1140, 1280, 1330, 1560, 1620, 1420, 1430, 1520, 1560, 1622, 1706]

const last = REVENUE.length - 1
export const REV = REVENUE[last]
export const EXP = EXPENSE[last]
export const NET = REV - EXP
const pct = (a: number, b: number) => ((a - b) / b) * 100

/** Where the money went last month, thousands (adds up to EXP). */
export const SPEND = [
  { label: 'Payroll', value: 702 },
  { label: 'AI inference', value: 418 },
  { label: 'Cloud', value: 236 },
  { label: 'Marketing', value: 214 },
  { label: 'Manufacturing', value: 96 },
  { label: 'Other', value: 40 },
]

/* ───────────── people ───────────── */

export const MAU = 284_600
export const DAU = 96_240
export const SIGNUPS_30 = 31_480
export const RETENTION_D30 = 46.2

export const AI_COST = SPEND[1].value
export const AI_PER_USER = (AI_COST * 1000) / MAU
export const COST_PER_USER = (EXP * 1000) / MAU
export const ARPU = (REV * 1000) / MAU

/** New sign-ups per week, thousands (the last four add up to SIGNUPS_30). */
export const WEEKLY_SIGNUPS = [5.21, 5.62, 5.94, 6.1, 6.02, 6.58, 7.06, 6.98, 7.42, 7.86, 7.71, 8.49]
export const WEEK_LABELS = ['Sep 29', 'Oct 6', 'Oct 13', 'Oct 20', 'Oct 27', 'Nov 3', 'Nov 10', 'Nov 17', 'Nov 24', 'Dec 1', 'Dec 8', 'Dec 15']

export const COUNTRIES = [
  { code: 'US', name: 'United States', users: 72_410 },
  { code: 'IN', name: 'India', users: 48_920 },
  { code: 'GB', name: 'United Kingdom', users: 26_310 },
  { code: 'DE', name: 'Germany', users: 21_780 },
  { code: 'BR', name: 'Brazil', users: 18_240 },
  { code: 'JP', name: 'Japan', users: 16_920 },
]

/** Cities on the heat map: longitude, latitude, active users. */
export const CITIES: { name: string; lon: number; lat: number; users: number }[] = [
  { name: 'San Francisco', lon: -122.4, lat: 37.8, users: 12_800 },
  { name: 'Los Angeles', lon: -118.2, lat: 34, users: 9_600 },
  { name: 'Chicago', lon: -87.6, lat: 41.9, users: 6_100 },
  { name: 'New York', lon: -74, lat: 40.7, users: 14_200 },
  { name: 'Toronto', lon: -79.4, lat: 43.7, users: 5_200 },
  { name: 'Mexico City', lon: -99.1, lat: 19.4, users: 4_100 },
  { name: 'São Paulo', lon: -46.6, lat: -23.5, users: 9_800 },
  { name: 'Buenos Aires', lon: -58.4, lat: -34.6, users: 3_200 },
  { name: 'London', lon: -0.1, lat: 51.5, users: 15_600 },
  { name: 'Paris', lon: 2.35, lat: 48.9, users: 7_400 },
  { name: 'Berlin', lon: 13.4, lat: 52.5, users: 8_900 },
  { name: 'Madrid', lon: -3.7, lat: 40.4, users: 4_300 },
  { name: 'Stockholm', lon: 18, lat: 59.3, users: 2_900 },
  { name: 'Lagos', lon: 3.4, lat: 6.5, users: 3_600 },
  { name: 'Nairobi', lon: 36.8, lat: -1.3, users: 2_100 },
  { name: 'Cape Town', lon: 18.4, lat: -33.9, users: 1_900 },
  { name: 'Dubai', lon: 55.3, lat: 25.2, users: 5_400 },
  { name: 'Mumbai', lon: 72.9, lat: 19.1, users: 14_900 },
  { name: 'Delhi', lon: 77.2, lat: 28.6, users: 11_200 },
  { name: 'Bengaluru', lon: 77.6, lat: 13, users: 16_400 },
  { name: 'Singapore', lon: 103.8, lat: 1.35, users: 6_300 },
  { name: 'Jakarta', lon: 106.8, lat: -6.2, users: 4_400 },
  { name: 'Shanghai', lon: 121.5, lat: 31.2, users: 3_800 },
  { name: 'Seoul', lon: 127, lat: 37.6, users: 5_900 },
  { name: 'Tokyo', lon: 139.7, lat: 35.7, users: 10_800 },
  { name: 'Sydney', lon: 151.2, lat: -33.9, users: 6_700 },
]

export const DEVICES = [
  { label: 'iOS', share: 44 },
  { label: 'Android', share: 31 },
  { label: 'Web', share: 17 },
  { label: 'macOS', share: 8 },
]

/** Monthly cohorts: share still active n months after joining. */
export const COHORTS = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'].map((m, r) => ({
  label: `${m} '26`,
  size: [18_420, 21_060, 22_810, 24_390, 27_140, 30_880][r],
  cells: Array.from({ length: 6 - r }, (_, c) => (c === 0 ? 100 : Math.round(100 * (0.42 + 0.03 * r) * Math.pow(0.93, c - 1) + 6 - c))),
}))

/* ───────────── products ───────────── */

export interface Product {
  id: string
  name: string
  kind: string
  price: number
  sold: number
  stock: number
  reorder: number
  rating: number
  reviews: number
  returns: number
  image: string
  badge?: string
  /** Units sold per month, last six months. */
  monthly: number[]
}

export const PRODUCTS: Product[] = [
  { id: 'buds', name: 'Starloom Buds', kind: 'Audio', price: 199, sold: 2_410, stock: 4_820, reorder: 1_500, rating: 4.8, reviews: 2_914, returns: 2.1, image: buds, badge: 'Best seller', monthly: [1_420, 1_560, 1_690, 1_810, 2_060, 2_410] },
  { id: 'ring', name: 'Starloom Ring', kind: 'Health', price: 349, sold: 1_180, stock: 1_240, reorder: 1_100, rating: 4.7, reviews: 1_386, returns: 3.4, image: ring, monthly: [610, 690, 780, 860, 1_010, 1_180] },
  { id: 'orb', name: 'Starloom Orb', kind: 'Home', price: 279, sold: 960, stock: 3_060, reorder: 900, rating: 4.6, reviews: 1_102, returns: 1.8, image: orb, monthly: [720, 760, 790, 820, 880, 960] },
  { id: 'lens', name: 'Starloom Lens', kind: 'Vision', price: 449, sold: 640, stock: 690, reorder: 800, rating: 4.5, reviews: 418, returns: 4.6, image: lens, badge: 'New', monthly: [0, 0, 120, 280, 460, 640] },
]
export const SIX_MONTHS = MONTHS.slice(-6)
export const DEVICE_REVENUE = PRODUCTS.reduce((s, p) => s + p.sold * p.price, 0) / 1000
export const SUB_REVENUE = REV - DEVICE_REVENUE
export const UNITS = PRODUCTS.reduce((s, p) => s + p.sold, 0)
export const ORDERS = 4_986

/* ───────────── AI ───────────── */

export const AI_MODELS = ['Reasoning', 'Voice', 'Vision', 'Embeddings']
/** AI spend per week by model, thousands. */
export const AI_WEEKS = [
  [38, 18, 10, 5],
  [40, 19, 11, 5],
  [41, 19, 12, 6],
  [43, 21, 12, 6],
  [45, 22, 13, 6],
  [46, 23, 14, 7],
  [48, 24, 15, 7],
  [50, 26, 16, 8],
]
export const AI_WEEK_LABELS = ['Oct 27', 'Nov 3', 'Nov 10', 'Nov 17', 'Nov 24', 'Dec 1', 'Dec 8', 'Dec 15']

/* ───────────── the last 30 days, by day ───────────── */

function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

/** Daily revenue (thousands) for the last 30 days, with weekends, Black Friday and Cyber Monday; sums to REV. */
export const DAYS = (() => {
  const rnd = seeded(7)
  const start = new Date(2026, 10, 20)
  const raw = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const dow = d.getDay()
    let v = 1 + i * 0.012 + (dow === 0 || dow === 6 ? -0.14 : 0.04) + (rnd() - 0.5) * 0.12
    if (d.getMonth() === 10 && d.getDate() === 27) v *= 2.05 // Black Friday
    if (d.getMonth() === 10 && d.getDate() === 30) v *= 1.6 // Cyber Monday
    return { label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), v }
  })
  const sum = raw.reduce((s, d) => s + d.v, 0)
  return raw.map((d) => ({ label: d.label, revenue: (d.v / sum) * REV, users: 0 }))
})()
// active users per day follow revenue loosely, around the DAU
DAYS.forEach((d, i) => (d.users = Math.round(DAU * (0.86 + 0.14 * (i / 29)) * (0.94 + (d.revenue / (REV / 30)) * 0.06))))

export const TODAY = { revenue: 86.2, goal: 100, orders: 642, signups: 1_084, requests: 2.41 }

export const REGIONS = [
  { label: 'North America', share: 38 },
  { label: 'Europe', share: 27 },
  { label: 'Asia Pacific', share: 26 },
  { label: 'Latin America', share: 6 },
  { label: 'Africa & ME', share: 3 },
]

export const ORDERS_RECENT = [
  { id: '#48213', who: 'Maya Chen', photo: maya, product: 0, qty: 2, status: 'Paid', ago: '2 min' },
  { id: '#48212', who: 'Aarav Shah', photo: aarav, product: 3, qty: 1, status: 'Shipped', ago: '9 min' },
  { id: '#48211', who: 'Lena Fischer', photo: lena, product: 1, qty: 1, status: 'Paid', ago: '14 min' },
  { id: '#48210', who: 'Rafael Costa', photo: rafael, product: 2, qty: 1, status: 'Refunded', ago: '22 min' },
  { id: '#48209', who: 'Grace Kim', photo: grace, product: 0, qty: 1, status: 'Shipped', ago: '31 min' },
] as const

export const PEOPLE = { maya, aisha, noah, aarav, lena, rafael, kenji, priya, grace, zara, boss }

export const KPI = {
  revenue: { value: REV * 1000, delta: pct(REV, REVENUE[last - 1]) },
  expense: { value: EXP * 1000, delta: pct(EXP, EXPENSE[last - 1]) },
  net: { value: NET * 1000, delta: pct(NET, REVENUE[last - 1] - EXPENSE[last - 1]) },
  users: { value: MAU, delta: 8.4 },
  dau: { value: DAU, delta: 5.9 },
  signups: { value: SIGNUPS_30, delta: 12.1 },
  retention: { value: RETENTION_D30, delta: 1.8 },
  orders: { value: ORDERS, delta: 14.2 },
  ai: { value: AI_COST * 1000, delta: 9.6 },
  cpu: { value: COST_PER_USER, delta: -2.9 },
}

/** Little trend lines for the tiles (any scale; only the shape is drawn). */
export const SPARK = {
  revenue: REVENUE.slice(-10),
  expense: EXPENSE.slice(-10),
  net: REVENUE.slice(-10).map((r, i) => r - EXPENSE.slice(-10)[i]),
  users: [201, 212, 220, 231, 238, 247, 255, 263, 274, 284.6],
  dau: [70, 72, 75, 77, 80, 83, 86, 89, 92, 96.2],
  signups: WEEKLY_SIGNUPS.slice(-10),
  retention: [42.1, 42.8, 43.0, 43.9, 44.2, 44.0, 44.9, 45.3, 44.4, 46.2],
  orders: [3.1, 3.3, 3.2, 3.6, 3.8, 3.9, 4.1, 4.3, 4.4, 4.99],
  ai: AI_WEEKS.map((w) => w.reduce((a, b) => a + b, 0)),
  cpu: [6.42, 6.38, 6.31, 6.36, 6.24, 6.2, 6.17, 6.09, 6.17, COST_PER_USER],
}

/* ───────────── orders ───────────── */

const COLOR = { a: 'var(--an-accent)', b: 'var(--an-accent2)', c: 'var(--an-accent3)', d: 'var(--an-accent4)', e: 'var(--an-accent5)', f: 'var(--an-accent6)' }

/** The three warehouses and the units each one shipped (adds up to UNITS). */
export const HUBS = [
  { id: 'lou', name: 'Louisville', lon: -85.7, lat: 38.2, units: 2_180, color: COLOR.a, tag: [70, -14] },
  { id: 'rtm', name: 'Rotterdam', lon: 4.5, lat: 51.9, units: 1_560, color: COLOR.c, tag: [-72, -12] },
  { id: 'sin', name: 'Singapore', lon: 103.8, lat: 1.35, units: 1_450, color: COLOR.d, tag: [-30, 25] },
]

/** The busiest lanes: units in the last 30 days, and how a parcel on the map runs (seconds per trip, where it starts). */
export const LANES = [
  { hub: 0, city: 'San Francisco', lon: -122.4, lat: 37.8, units: 412, trip: 3.2, at: 0.55 },
  { hub: 0, city: 'Vancouver', lon: -123.1, lat: 49.3, units: 186, trip: 3.8, at: 0.1 },
  { hub: 0, city: 'Mexico City', lon: -99.1, lat: 19.4, units: 158, trip: 2.9, at: 0.3 },
  { hub: 0, city: 'São Paulo', lon: -46.6, lat: -23.5, units: 274, trip: 4.6, at: 0.62 },
  { hub: 0, city: 'Bogotá', lon: -74.1, lat: 4.7, units: 96, trip: 3.4, at: 0.05 },
  { hub: 1, city: 'Madrid', lon: -3.7, lat: 40.4, units: 164, trip: 2.6, at: 0.4 },
  { hub: 1, city: 'Stockholm', lon: 18, lat: 59.3, units: 121, trip: 2.5, at: 0.7 },
  { hub: 1, city: 'Dubai', lon: 55.3, lat: 25.2, units: 208, trip: 3.6, at: 0.2 },
  { hub: 1, city: 'Lagos', lon: 3.4, lat: 6.5, units: 88, trip: 3.5, at: 0.58 },
  { hub: 1, city: 'Cape Town', lon: 18.4, lat: -33.9, units: 74, trip: 4.8, at: 0.35 },
  { hub: 2, city: 'Mumbai', lon: 72.9, lat: 19.1, units: 318, trip: 3.1, at: 0.48 },
  { hub: 2, city: 'Tokyo', lon: 139.7, lat: 35.7, units: 296, trip: 3.4, at: 0.66 },
  { hub: 2, city: 'Seoul', lon: 127, lat: 37.6, units: 172, trip: 3.7, at: 0.15 },
  { hub: 2, city: 'Sydney', lon: 151.2, lat: -33.9, units: 227, trip: 3.9, at: 0.52 },
]

/** Where every unit of the last 30 days is now (adds up to UNITS). */
export const STATUS_FLOW = [
  { label: 'Delivered', value: 4_180, color: 'var(--an-up)' },
  { label: 'In transit', value: 612, color: COLOR.b },
  { label: 'Processing', value: 256, color: COLOR.e },
  { label: 'Returned', value: 142, color: 'var(--an-down)' },
]
export const ORDER_VALUE = (DEVICE_REVENUE * 1000) / ORDERS

/** Share of deliveries by days on the way; five days is the promise. */
export const DELIVERY_DAYS = [18, 31, 26, 14, 7, 3, 1]
export const PROMISE_DAYS = 5
export const ON_TIME = DELIVERY_DAYS.slice(0, PROMISE_DAYS).reduce((a, b) => a + b, 0)

export const PAYMENTS = [
  { label: 'Cards', share: 46, color: COLOR.a },
  { label: 'Apple Pay', share: 27, color: COLOR.c },
  { label: 'UPI', share: 16, color: COLOR.b },
  { label: 'PayPal', share: 11, color: COLOR.d },
]

/** Orders by hour of the day, share of the daily total in %. */
export const HOURS = [1.6, 1.1, 0.8, 0.6, 0.7, 1.2, 2.1, 3.2, 4.3, 5.0, 5.4, 5.8, 6.3, 5.7, 5.1, 4.9, 5.2, 5.9, 6.9, 7.8, 8.4, 7.1, 4.2, 2.7]

/* ───────────── reports ───────────── */

/** This year's revenue so far (January to November), the goal, and the outlook for the next six months; thousands. */
export const YEAR_TO_DATE = REVENUE.slice(7).reduce((a, b) => a + b, 0)
export const YEAR_GOAL = 20_000
export const OUTLOOK = [2610, 2680, 2820, 3010, 3190, 3400]
export const OUTLOOK_MONTHS = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May']
export const YEAR_CLOSE = YEAR_TO_DATE + OUTLOOK[0]
export const LAST_YEAR = REVENUE[last - 12]

export const SCORES = [
  { label: 'Growth', now: 92, before: 74 },
  { label: 'Revenue', now: 88, before: 71 },
  { label: 'Retention', now: 76, before: 68 },
  { label: 'Support', now: 84, before: 79 },
  { label: 'Delivery', now: ON_TIME, before: 82 },
  { label: 'Product', now: 81, before: 72 },
]

/** What November's revenue was made of, thousands: the four devices and the three plans (adds up to REV). */
const plan = (share: number) => SUB_REVENUE * share
export const MIX = {
  devices: PRODUCTS.map((p, i) => ({ label: p.name.replace('Starloom ', ''), value: (p.sold * p.price) / 1000, color: [COLOR.a, COLOR.b, COLOR.c, COLOR.d][i] })),
  plans: [
    { label: 'Team plan', value: plan(0.53), color: COLOR.e },
    { label: 'Pro plan', value: plan(0.33), color: COLOR.f },
    { label: 'Starter', value: plan(0.14), color: 'var(--an-up)' },
  ],
}

/** Orders per day for the last 52 weeks (Sunday to Saturday); the last 30 days are the same days as on Home. */
export const YEAR_DAYS = (() => {
  const rnd = seeded(23)
  const end = new Date(2026, 11, 19)
  return Array.from({ length: 364 }, (_, i) => {
    const d = new Date(end)
    d.setDate(end.getDate() - 363 + i)
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    const recent = i - (364 - DAYS.length)
    if (recent >= 0) return { label, month: d.getMonth(), orders: Math.round((DAYS[recent].revenue / REV) * ORDERS) }
    const m = (d.getFullYear() - 2025) * 12 + d.getMonth() - 5
    const weekend = d.getDay() === 0 || d.getDay() === 6
    const sale = d.getMonth() === 6 && d.getDate() >= 12 && d.getDate() <= 15 ? 1.5 : 1
    return { label, month: d.getMonth(), orders: Math.round(((ORDERS / 30) * REVENUE[Math.min(last, m)] * (weekend ? 0.84 : 1.05) * sale * (0.82 + rnd() * 0.36)) / REV) }
  })
})()

/* ───────────── marketing ───────────── */

export const VISITORS = 1_240_000
export const CONVERSION = (SIGNUPS_30 / VISITORS) * 100
export const AD_SPEND = SPEND[3].value
export const COST_PER_SIGNUP = (AD_SPEND * 1000) / SIGNUPS_30

/** Ad campaigns: spend in thousands (adds up to AD_SPEND) and what each dollar brought back. */
export const CAMPAIGNS = [
  { label: 'Black Friday', spend: 78, back: 5.6, color: COLOR.a, side: 'below' },
  { label: 'Creators', spend: 52, back: 2.4, color: COLOR.c, side: 'right' },
  { label: 'Search', spend: 41, back: 4.1, color: COLOR.b, side: 'left' },
  { label: 'Retargeting', spend: 31, back: 6.2, color: COLOR.e, side: 'above' },
  { label: 'Newsletter', spend: 12, back: 9.4, color: COLOR.d, side: 'right' },
] satisfies { label: string; spend: number; back: number; color: string; side: 'above' | 'below' | 'left' | 'right' }[]
export const AD_RETURN = CAMPAIGNS.reduce((s, c) => s + c.spend * c.back, 0) / AD_SPEND

export const FUNNEL = [
  { label: 'Visited', value: VISITORS, color: COLOR.a },
  { label: 'Explored', value: 682_000, color: COLOR.b },
  { label: 'Started', value: 96_400, color: COLOR.e },
  { label: 'Signed up', value: SIGNUPS_30, color: COLOR.c },
  { label: 'Paid', value: 7_240, color: COLOR.d },
]

/** Visitors per week by channel, thousands, last 12 weeks. */
export const CHANNELS = [
  { label: 'Organic', color: COLOR.a, weeks: [48, 51, 55, 54, 60, 66, 70, 74, 79, 88, 90, 96] },
  { label: 'Social', color: COLOR.c, weeks: [22, 25, 24, 31, 38, 36, 41, 52, 74, 66, 58, 62] },
  { label: 'Search ads', color: COLOR.b, weeks: [30, 29, 33, 35, 34, 38, 40, 41, 50, 47, 46, 48] },
  { label: 'Email', color: COLOR.d, weeks: [12, 18, 14, 16, 24, 19, 22, 28, 46, 33, 30, 34] },
  { label: 'Referral', color: COLOR.e, weeks: [14, 13, 16, 18, 17, 20, 22, 21, 24, 26, 27, 28] },
  { label: 'Direct', color: COLOR.f, weeks: [16, 17, 17, 18, 19, 20, 21, 22, 27, 24, 25, 26] },
]

/** People on the site right now, by city; the globe turns from one to the next. */
export const LIVE = [
  { code: 'LDN', name: 'London', lon: -0.1, lat: 51.5, now: 386 },
  { code: 'BLR', name: 'Bengaluru', lon: 77.6, lat: 13, now: 412 },
  { code: 'NYC', name: 'New York', lon: -74, lat: 40.7, now: 341 },
  { code: 'SAO', name: 'São Paulo', lon: -46.6, lat: -23.5, now: 238 },
]
export const LIVE_TOTAL = 3_482

/** How well a post does by weekday (Monday first) and two-hour slot, 0–1. */
export const POST_TIMES = Array.from({ length: 7 }, (_, d) =>
  Array.from({ length: 12 }, (_, s) => {
    const h = s * 2 + 1
    const bump = (at: number, wide: number) => Math.exp(-((h - at) ** 2) / (2 * wide * wide))
    const weekend = d > 4
    const v = 0.06 + bump(weekend ? 11 : 13, 2.2) * (weekend ? 0.62 : 0.5) + bump(19.5, 2) * [0.66, 0.74, 0.8, 0.94, 0.78, 0.56, 0.7][d]
    return Math.min(1, v * (0.94 + ((d * 5 + s * 3) % 7) * 0.018))
  }),
)

/* ───────────── messages ───────────── */

const bump = (h: number, at: number, wide: number) => Math.exp(-((h - at) ** 2) / (2 * wide * wide))

/** Messages per hour of an average day, by channel. */
export const MSG_CHANNELS = [
  { label: 'Live chat', short: 'Chat', color: COLOR.a, shape: (h: number) => 2 + 21 * bump(h, 11, 2.6) + 26 * bump(h, 20, 2.2) },
  { label: 'Email', short: 'Email', color: COLOR.b, shape: (h: number) => 3 + 24 * bump(h, 9.5, 2.2) + 9 * bump(h, 15, 3) },
  { label: 'WhatsApp', short: 'WhatsApp', color: COLOR.f, shape: (h: number) => 2 + 9 * bump(h, 13, 3) + 30 * bump(h, 21, 2) },
  { label: 'Instagram', short: 'Instagram', color: COLOR.c, shape: (h: number) => 1 + 6 * bump(h, 12.5, 2) + 19 * bump(h, 22, 1.8) },
  { label: 'Phone', short: 'Phone', color: COLOR.d, shape: (h: number) => 10 * bump(h, 11, 2.4) + 8 * bump(h, 16, 2) },
].map(({ shape, ...c }) => ({ ...c, hours: Array.from({ length: 24 }, (_, h) => Math.round(shape(h))) }))
export const CONVERSATIONS = MSG_CHANNELS.reduce((s, c) => s + c.hours.reduce((a, b) => a + b, 0), 0) * 30
export const FIRST_REPLY = 102 // seconds
export const AI_SOLVED = 64 // % closed by the assistant alone
export const UNREAD = 12

export interface Thread {
  id: number
  who: string
  photo: string
  /** index in MSG_CHANNELS */
  channel: number
  text: string
  ago: string
  unread: boolean
}
export const THREADS: Thread[] = [
  { id: 1, who: 'Maya Chen', photo: maya, channel: 0, text: 'My Buds case stopped charging overnight, can I swap it?', ago: '2 min', unread: true },
  { id: 2, who: 'Aarav Shah', photo: aarav, channel: 2, text: 'Order #48212 says shipped. Do you have a tracking link?', ago: '6 min', unread: true },
  { id: 3, who: 'Lena Fischer', photo: lena, channel: 1, text: 'Invoice for March shows the old address, please update.', ago: '11 min', unread: true },
  { id: 4, who: 'Kenji Sato', photo: kenji, channel: 3, text: 'Is the Orb coming back in black?', ago: '18 min', unread: false },
  { id: 5, who: 'Priya Nair', photo: priya, channel: 0, text: 'Thanks, the Ring paired on the second try!', ago: '24 min', unread: false },
  { id: 6, who: 'Rafael Costa', photo: rafael, channel: 1, text: 'Following up on my refund for the Lens.', ago: '31 min', unread: true },
  { id: 7, who: 'Grace Kim', photo: grace, channel: 4, text: 'Voicemail · asked about the family plan.', ago: '44 min', unread: false },
  { id: 8, who: 'Noah Reed', photo: noah, channel: 2, text: 'Can I change the delivery date to Friday?', ago: '52 min', unread: false },
]
/** Messages that come in while the page is open, and how many seconds after it opened. */
export const INCOMING: (Thread & { after: number })[] = [
  { id: 101, who: 'Zara Ahmed', photo: zara, channel: 3, text: 'Just unboxed the Lens. It is stunning!', ago: 'now', unread: true, after: 1.7 },
  { id: 102, who: 'Aisha Bello', photo: aisha, channel: 0, text: 'Hi! Does the Ring ship to Lagos?', ago: 'now', unread: true, after: 5.4 },
]

/** How the last 14 days of messages read: share that is positive and share that is negative, in %. */
export const MOOD = [
  [68, 9], [70, 8], [66, 11], [71, 8], [73, 7], [69, 9], [64, 13], [58, 19], [66, 11], [72, 7], [74, 6], [76, 6], [75, 7], [78, 5],
].map(([pos, neg], i) => ({ label: `Dec ${i + 6}`, pos, neg }))
export const MOOD_NOW = { pos: 71, neutral: 21, neg: 8 }

/** What people write about: conversations in the last 30 days and the change on the month before, in %. */
export const TOPICS = [
  { label: 'Order status', count: 6_910, delta: 6, color: COLOR.a },
  { label: 'Pairing', count: 4_970, delta: -12, color: COLOR.b },
  { label: 'Refunds', count: 3_640, delta: 4, color: COLOR.c },
  { label: 'Battery', count: 3_100, delta: 18, color: COLOR.d },
  { label: 'Billing', count: 2_840, delta: -3, color: COLOR.e },
  { label: 'Shipping', count: 2_590, delta: 9, color: COLOR.f },
  { label: 'Repairs', count: 2_140, delta: 2, color: COLOR.b },
  { label: 'Login', count: 1_890, delta: -21, color: COLOR.a },
  { label: 'Sizing', count: 1_670, delta: 5, color: COLOR.c },
]

/* ───────────── support ───────────── */

/** Three desks hand the queue to each other round the clock. Hours are local office hours. */
export const DESKS = [
  { name: 'Austin', lon: -97.7, lat: 30.3, utc: -6, from: 9, to: 18, agents: 14, color: COLOR.a, tag: [16, 15, 'start'] },
  { name: 'Dublin', lon: -6.3, lat: 53.3, utc: 0, from: 8, to: 17, agents: 11, color: COLOR.e, tag: [-14, -8, 'end'] },
  { name: 'Manila', lon: 121, lat: 14.6, utc: 8, from: 7, to: 16, agents: 18, color: COLOR.b, tag: [15, -8, 'start'] },
] satisfies { name: string; lon: number; lat: number; utc: number; from: number; to: number; agents: number; color: string; tag: [number, number, 'start' | 'middle' | 'end'] }[]
/** The time the page opens at, in hours UTC. */
export const NOW_UTC = 15.5
/** Open tickets by the customer's city. */
export const TICKET_CITIES = [
  { name: 'San Francisco', lon: -122.4, lat: 37.8, open: 15 },
  { name: 'Mexico City', lon: -99.1, lat: 19.4, open: 8 },
  { name: 'New York', lon: -74, lat: 40.7, open: 21 },
  { name: 'Buenos Aires', lon: -58.4, lat: -34.6, open: 12 },
  { name: 'London', lon: -0.1, lat: 51.5, open: 18 },
  { name: 'Berlin', lon: 13.4, lat: 52.5, open: 9 },
  { name: 'Lagos', lon: 3.4, lat: 6.5, open: 6 },
  { name: 'Dubai', lon: 55.3, lat: 25.2, open: 8 },
  { name: 'Mumbai', lon: 72.9, lat: 19.1, open: 17 },
  { name: 'Singapore', lon: 103.8, lat: 1.35, open: 11 },
  { name: 'Tokyo', lon: 139.7, lat: 35.7, open: 14 },
  { name: 'Sydney', lon: 151.2, lat: -33.9, open: 9 },
]
export const OPEN_TICKETS = TICKET_CITIES.reduce((s, c) => s + c.open, 0)
export const FIRST_RESPONSE = 252 // seconds
export const RESOLUTION_HOURS = 5.4
export const FIRST_FIX = 78 // % solved in one reply

/** Share of customers who rated their answer good, by week; the dip is the week of the pairing bug. */
export const CSAT_WEEKS = [90, 92, 91, 78, 88, 93, 95, 94]
export const CSAT_LABELS = ['Oct 27', 'Nov 3', 'Nov 10', 'Nov 17', 'Nov 24', 'Dec 1', 'Dec 8', 'Dec 15']
export const CSAT_RATINGS = 1_284

/** The oldest open tickets: hours since they were opened, and the hours their priority allows. */
export const QUEUE = [
  { id: '#9214', title: 'Buds will not pair after update', level: 'Urgent', age: 4.6, allowed: 4 },
  { id: '#9207', title: 'Charged twice for the Ring', level: 'Urgent', age: 3.3, allowed: 4 },
  { id: '#9198', title: 'Orb arrived with a cracked base', level: 'High', age: 6.1, allowed: 8 },
  { id: '#9183', title: 'Cannot log in on a new phone', level: 'High', age: 3.9, allowed: 8 },
  { id: '#9176', title: 'Change the delivery address', level: 'Normal', age: 14.2, allowed: 24 },
  { id: '#9161', title: 'Lens strap size exchange', level: 'Normal', age: 9.5, allowed: 24 },
  { id: '#9154', title: 'Question about the family plan', level: 'Normal', age: 4.1, allowed: 24 },
]

/** The team this week: tickets solved, minutes to a first reply, and their rating out of 5. */
export const AGENTS = [
  { name: 'Priya Nair', photo: priya, solved: 184, reply: 3.1, rating: 4.9 },
  { name: 'Noah Reed', photo: noah, solved: 162, reply: 3.8, rating: 4.8 },
  { name: 'Aisha Bello', photo: aisha, solved: 151, reply: 4.4, rating: 4.9 },
  { name: 'Kenji Sato', photo: kenji, solved: 127, reply: 4.9, rating: 4.7 },
  { name: 'Lena Fischer', photo: lena, solved: 98, reply: 5.6, rating: 4.6 },
]

/* ───────────── integrations ───────────── */

/** Connected apps: requests a minute, which way they flow, and the events they send. */
export const APPS = [
  { id: 'stripe', name: 'Stripe', kind: 'Payments', mark: 'St', rate: 420, way: 'in', color: COLOR.e, events: ['payment.succeeded', 'charge.refunded', 'invoice.paid'] },
  { id: 'shopify', name: 'Shopify', kind: 'Store', mark: 'Sh', rate: 310, way: 'in', color: COLOR.f, events: ['order.created', 'order.fulfilled', 'stock.updated'] },
  { id: 'mailchimp', name: 'Mailchimp', kind: 'Email', mark: 'Mc', rate: 164, way: 'out', color: COLOR.d, events: ['campaign.sent', 'member.added'] },
  { id: 'hubspot', name: 'HubSpot', kind: 'CRM', mark: 'Hs', rate: 128, way: 'out', color: COLOR.c, events: ['contact.updated', 'deal.won'] },
  { id: 'slack', name: 'Slack', kind: 'Alerts', mark: 'Sl', rate: 96, way: 'out', color: COLOR.b, events: ['alert.posted', 'digest.posted'] },
  { id: 'zapier', name: 'Zapier', kind: 'Automation', mark: 'Za', rate: 74, way: 'in', color: COLOR.d, events: ['zap.ran', 'task.done'] },
  { id: 'github', name: 'GitHub', kind: 'Deploys', mark: 'Gh', rate: 42, way: 'in', color: COLOR.a, events: ['deploy.finished', 'push.main'] },
  { id: 'sheets', name: 'Sheets', kind: 'Reports', mark: 'Gs', rate: 38, way: 'out', color: COLOR.f, events: ['row.added', 'report.synced'] },
] satisfies { id: string; name: string; kind: string; mark: string; rate: number; way: 'in' | 'out'; color: string; events: string[] }[]
export const APP_RATE = APPS.reduce((s, a) => s + a.rate, 0)
export const REQUESTS_30 = APP_RATE * 60 * 24 * 30
export const PLAN_REQUESTS = 90_000_000
export const STATUS_CODES = [
  { label: '2xx', share: 98.6, color: 'var(--an-up)' },
  { label: '4xx', share: 1.28, color: COLOR.d },
  { label: '5xx', share: 0.12, color: 'var(--an-down)' },
]
export const ERROR_RATE = STATUS_CODES[2].share

/** Response time through the day, in ms: half of requests, 95 % and 99 %. A deploy at 2 pm shows as a bump. */
export const LATENCY_HOURS = Array.from({ length: 24 }, (_, h) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`)
export const DEPLOY_AT = 14
export const LATENCY = (() => {
  const busy = (h: number) => 0.35 * bump(h, 11, 3) + 0.5 * bump(h, 20, 2.6)
  const deploy = (h: number) => bump(h, DEPLOY_AT, 0.7)
  const wob = (h: number, k: number) => ((h * 7 + k * 5) % 6) - 2.5
  return [
    { label: 'p50', color: COLOR.b, values: LATENCY_HOURS.map((_, h) => Math.round(58 + 22 * busy(h) + 18 * deploy(h) + wob(h, 1))) },
    { label: 'p95', color: COLOR.a, values: LATENCY_HOURS.map((_, h) => Math.round(150 + 70 * busy(h) + 96 * deploy(h) + wob(h, 2) * 3)) },
    { label: 'p99', color: COLOR.c, values: LATENCY_HOURS.map((_, h) => Math.round(262 + 130 * busy(h) + 240 * deploy(h) + wob(h, 3) * 6)) },
  ]
})()
export const P95 = Math.round(LATENCY[1].values.reduce((a, b) => a + b, 0) / 24)

/** The last 45 days of each service: minutes it was slow or down that day. */
export const UPTIME_DAYS = 45
export const SERVICES = [
  { label: 'API', down: { 12: 18 } },
  { label: 'Webhooks', down: { 12: 26, 31: 7 } },
  { label: 'Dashboard', down: {} },
  { label: 'Sign-in', down: { 38: 4 } },
].map((s) => {
  const days = Array.from({ length: UPTIME_DAYS }, (_, d) => (s.down as Record<number, number>)[d] ?? 0)
  return { label: s.label, days, up: 100 - (days.reduce((a, b) => a + b, 0) / (UPTIME_DAYS * 1440)) * 100 }
})
export const UPTIME = SERVICES.reduce((s, x) => s + x.up, 0) / SERVICES.length
/** Day d of the 45 as a date label (the last one is 19 December). */
export const uptimeDay = (d: number) => {
  const n = 19 - (UPTIME_DAYS - 1 - d)
  return n > 0 ? `Dec ${n}` : `Nov ${30 + n}`
}

/** The newest webhook deliveries when the page opens. */
export const DELIVERIES = [
  { app: 0, event: 'payment.succeeded', code: 200, ms: 84 },
  { app: 1, event: 'order.created', code: 200, ms: 112 },
  { app: 5, event: 'zap.ran', code: 200, ms: 96 },
  { app: 0, event: 'invoice.paid', code: 200, ms: 78 },
  { app: 6, event: 'deploy.finished', code: 200, ms: 143 },
  { app: 1, event: 'stock.updated', code: 500, ms: 2_004 },
  { app: 0, event: 'charge.refunded', code: 200, ms: 91 },
]
