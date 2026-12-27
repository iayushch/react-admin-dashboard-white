import { useCallback, useImperativeHandle, useLayoutEffect, useRef, useState, type ComponentType, type ReactNode, type Ref } from 'react'
import gsap from 'gsap'
import { StarloomMark } from './lib/StarloomLogo'
import './neu.css'
import './admin-dashboard-neu.css'
import { LOOKS, lookVars } from './looks'
import { ArrivalContext } from './kit'
import { LAYOUTS, MOVE, PANES, SHEET, type Rect } from './layout'
import { PEOPLE, type PageId } from './data'
import { homeCards } from './pages/Home'
import { userCards } from './pages/Users'
import { financeCards } from './pages/Finance'
import { productCards } from './pages/Products'
import { orderCards } from './pages/Orders'
import { reportCards } from './pages/Reports'
import { marketingCards } from './pages/Marketing'
import { messageCards } from './pages/Messages'
import { supportCards } from './pages/Support'
import { integrationCards } from './pages/Integrations'
import { unread } from './live'
import {
  IconBell,
  IconCalendar,
  IconChevron,
  IconFinance,
  IconHome,
  IconIntegrations,
  IconMarketing,
  IconMessages,
  IconMoon,
  IconOrders,
  IconProducts,
  IconReports,
  IconSearch,
  IconSettings,
  IconSun,
  IconSupport,
  IconUsers,
} from './icons'

export interface AdminDashboardNeuHandle {
  /** Open a section, exactly as clicking it in the sidebar does. */
  go: (page: PageId) => void
  /** Play the opening again, on a section of your choice. */
  start: (page: PageId) => void
  /** Light to dark or back, exactly as the button in the header does. */
  toggleTheme: () => void
  /** Back to Home, with the opening. */
  reset: () => void
}

export interface AdminDashboardNeuProps {
  ref?: Ref<AdminDashboardNeuHandle>
  /** Who is signed in: the greeting and the profile use it. */
  name?: string
  /** Their photo (defaults to the sample portrait). */
  avatar?: string
  /** The theme it opens in. */
  theme?: 'light' | 'dark'
  /** Speed of every arrival: 1 is quick (the default), 2 takes twice as long, 0.6 is snappier. */
  pace?: number
  onNavigate?: (page: PageId) => void
}

const SECTIONS: { id: PageId; label: string; Icon: ComponentType<{ size?: number }> }[] = [
  { id: 'home', label: 'Home', Icon: IconHome },
  { id: 'users', label: 'Users', Icon: IconUsers },
  { id: 'finance', label: 'Finance', Icon: IconFinance },
  { id: 'products', label: 'Products', Icon: IconProducts },
]
const MORE: { id?: PageId; label: string; Icon: ComponentType<{ size?: number }>; count?: number }[] = [
  { id: 'marketing', label: 'Marketing', Icon: IconMarketing },
  { id: 'reports', label: 'Reports', Icon: IconReports },
  { id: 'orders', label: 'Orders', Icon: IconOrders },
  { id: 'messages', label: 'Messages', Icon: IconMessages, count: 12 },
  { id: 'support', label: 'Support', Icon: IconSupport },
  { id: 'integrations', label: 'Integrations', Icon: IconIntegrations },
]

const TITLES: Record<PageId, { title: string; sub: string }> = {
  home: { title: 'Home', sub: 'Everything across Starloom, at a glance' },
  users: { title: 'Users', sub: 'Who uses Starloom, and where' },
  finance: { title: 'Finance', sub: 'Revenue, spend, AI cost and margins' },
  products: { title: 'Products', sub: 'Four devices · sales, stock and reviews' },
  orders: { title: 'Orders', sub: 'From the warehouse to the front door, live' },
  reports: { title: 'Reports', sub: 'How the year is going, and where it is heading' },
  marketing: { title: 'Marketing', sub: 'Where customers come from, and what brings them' },
  messages: { title: 'Messages', sub: 'Every conversation, from every channel' },
  support: { title: 'Support', sub: 'The queue, the team and how customers rate them' },
  integrations: { title: 'Integrations', sub: 'Connected apps, API traffic and uptime' },
}

const CARDS: Record<PageId, () => ReactNode[]> = { home: homeCards, users: userCards, finance: financeCards, products: productCards, orders: orderCards, reports: reportCards, marketing: marketingCards, messages: messageCards, support: supportCards, integrations: integrationCards }

/**
 * Where the lamp hangs for each section, clockwise from the top (315° is top left). Every shadow on the page is worked
 * out from this one angle, so moving it turns all of them together.
 */
const LAMP: Record<PageId, number> = { home: 315, users: 344, finance: 296, products: 330, orders: 300, reports: 340, marketing: 318, messages: 304, support: 336, integrations: 322 }

const px = (r: Rect) => ({ left: r.x, top: r.y, width: r.w, height: r.h })

export function AdminDashboardNeuWeb({ ref, name = 'Boss', avatar = PEOPLE.boss, theme = 'light', pace = 1, onNavigate }: AdminDashboardNeuProps) {
  /** The button in the header turns light into dark; a second press goes back. */
  const [switched, setSwitched] = useState(false)
  useLayoutEffect(() => setSwitched(false), [theme])
  const L = LOOKS[switched ? (theme === 'dark' ? 'light' : 'dark') : theme]
  const waiting = unread.use()
  const [page, setPage] = useState<PageId>('home')
  const [active, setActive] = useState<PageId>('home')
  const [seq, setSeq] = useState(0)
  /** the section the opening plays on */
  const first = useRef<PageId>('home')
  const target = useRef<PageId>('home')
  const panes = useRef<(HTMLDivElement | null)[]>([])
  const hidden = useRef<boolean[]>(Array(PANES).fill(false))
  const stage = useRef<HTMLDivElement>(null)
  /** The cards on screen, in pane order. */
  const cardEls = () => Array.from(stage.current?.querySelectorAll<HTMLElement>('.an-card') ?? [])
  const root = useRef<HTMLDivElement>(null)
  const lamp = useRef({ angle: LAMP.home })
  const blob = useRef<HTMLSpanElement>(null)
  const nav = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLDivElement>(null)
  const side = useRef<HTMLElement>(null)
  const top = useRef<HTMLDivElement>(null)
  const move = useRef<gsap.core.Timeline | null>(null)
  /** true from the opening until the first change of section: the opening's cards wait for the sheet to split */
  const opening = useRef(true)
  const paceRef = useRef(pace)
  paceRef.current = pace
  const onNav = useRef(onNavigate)
  onNav.current = onNavigate

  const swingLamp = (p: PageId, duration: number, turns = 0) => {
    lamp.current.angle %= 360
    gsap.to(lamp.current, {
      angle: LAMP[p] + turns * 360,
      duration,
      ease: 'power2.inOut',
      overwrite: true,
      onUpdate: () => root.current?.style.setProperty('--neu-light-angle', `${lamp.current.angle.toFixed(2)}deg`),
    })
  }

  const moveBlob = useCallback((p: PageId, instant = false) => {
    const el = nav.current?.querySelector<HTMLElement>(`[data-nav="${p}"]`)
    const b = blob.current
    if (!el || !b) return
    const to = el.offsetTop
    if (instant) {
      gsap.set(b, { top: to, height: 36 })
      return
    }
    // the hollow stretches to the new item, then closes behind it with a little wobble
    const from = gsap.getProperty(b, 'top') as number
    const k = paceRef.current
    gsap.timeline()
      .to(b, { top: Math.min(from, to), height: Math.abs(to - from) + 36, duration: 0.17 * k, ease: 'power2.in' })
      .to(b, { top: to, height: 36, duration: 0.5 * k, ease: 'elastic.out(1, 0.72)' })
  }, [])

  /** The panes travel to a page's layout; panes it does not use shrink away. */
  const layOut = (tl: gsap.core.Timeline, p: PageId, at: number, k: number) => {
    LAYOUTS[p].forEach((rect, i) => {
      const el = panes.current[i]
      if (!el) return
      const t = at + (MOVE.start + i * MOVE.stagger) * k
      if (!rect) {
        if (!hidden.current[i]) tl.to(el, { opacity: 0, scale: 0.9, duration: 0.3 * k, ease: 'power2.in' }, t)
        hidden.current[i] = true
        return
      }
      if (hidden.current[i]) {
        tl.set(el, { ...px(rect), scale: 0.9, opacity: 0, '--neu-depth': 1 }, t)
        tl.to(el, { scale: 1, opacity: 1, duration: MOVE.travel * k, ease: 'expo.out' }, t + 0.12 * k)
      } else {
        tl.to(el, { ...px(rect), opacity: 1, scale: 1, duration: MOVE.travel * k, ease: MOVE.ease }, t)
        // a moving card is pressed almost flat into the page and rises again where it lands
        tl.to(el, { '--neu-depth': 0.3, duration: 0.1 * k, ease: 'power2.out' }, t)
        tl.to(el, { '--neu-depth': 1, duration: 0.42 * k, ease: 'back.out(2)' }, t + 0.24 * k)
      }
      hidden.current[i] = false
    })
  }

  /** The opening: one slab of the page's material splits into the cards of the first section. */
  const open = useCallback(() => {
    const k = paceRef.current
    move.current?.kill()
    const p = first.current
    target.current = p
    opening.current = true
    hidden.current = Array(PANES).fill(false)
    panes.current.forEach((el, i) => el && gsap.set(el, { ...px(SHEET), opacity: i === 0 ? 1 : 0, scale: 1, '--neu-depth': i === 0 ? 1 : 0 }))
    const tl = gsap.timeline()
    // the sheet arrives, then breaks into panes
    tl.fromTo(panes.current[0], { scale: 0.96, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3 * k, ease: 'power2.out' }, 0)
    panes.current.forEach((el, i) => el && i > 0 && tl.to(el, { opacity: 1, duration: 0.05 }, 0.3 * k))
    layOut(tl, p, 0.24 * k, k)
    if (side.current) tl.fromTo(side.current, { x: -24, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5 * k, ease: 'expo.out' }, 0)
    if (top.current) tl.fromTo(top.current, { y: -10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45 * k, ease: 'expo.out' }, 0.1 * k)
    move.current = tl
    swingLamp(p, 0)
    moveBlob(p, true)
  }, [moveBlob])

  const go = useCallback(
    (p: PageId) => {
      if (p === target.current) return
      const k = paceRef.current
      target.current = p
      opening.current = false
      setActive(p)
      moveBlob(p)
      swingLamp(p, 1.1 * k)
      onNav.current?.(p)
      move.current?.kill()
      const tl = gsap.timeline()
      const old = cardEls()
      tl.to(old, { opacity: 0, y: -6, duration: MOVE.out * k, stagger: 0.008 * k, ease: 'power1.in' }, 0)
      tl.call(() => setPage(p), [], MOVE.out * k)
      layOut(tl, p, 0, k)
      move.current = tl
    },
    [moveBlob],
  )

  /** Day to night: the lamp goes once round the page while the colours change, and every shadow turns with it. */
  const toggleTheme = useCallback(() => {
    setSwitched((s) => !s)
    swingLamp(target.current, 1.05 * paceRef.current, 1)
  }, [])

  const start = useCallback((p: PageId) => {
    setSwitched(false)
    first.current = p
    setPage(p)
    setActive(p)
    setSeq((s) => s + 1)
    onNav.current?.(p)
  }, [])

  useImperativeHandle(ref, () => ({ go, start, toggleTheme, reset: () => start('home') }), [go, start, toggleTheme])

  // first mount and every reset
  useLayoutEffect(() => {
    open()
  }, [seq, open])

  // a page's contents arrive card by card, each as its pane lands
  useLayoutEffect(() => {
    const k = paceRef.current
    const els = cardEls()
    const tw = gsap.fromTo(
      els,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.3 * k, ease: 'power2.out', delay: (n: number) => (MOVE.arrive(Number(els[n].dataset.pane)) + (opening.current ? 0.3 : 0)) * k },
    )
    if (title.current) gsap.fromTo(title.current, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 * k, ease: 'expo.out' })
    return () => {
      tw.kill()
    }
  }, [page, seq])

  const content = CARDS[page]()
  const cardOf = (i: number) => {
    const rect = LAYOUTS[page][i]
    const node = content[i]
    if (!rect || !node) return null
    // the card keeps its final size from the start and sits in the corner of its pane: while the pane is still
    // travelling or growing, the pane clips it, so nothing ever shows outside its own card
    return (
      <div key={`${page}-${seq}`} className="an-card" data-pane={i} style={{ left: 0, top: 0, width: rect.w, height: rect.h, opacity: 0 }}>
        <ArrivalContext.Provider value={{ pace, delay: MOVE.arrive(i) + 0.04 + (opening.current ? 0.3 : 0) }}>{node}</ArrivalContext.Provider>
      </div>
    )
  }
  const head = TITLES[active]

  return (
    <div ref={root} className="neu-ground an-root" style={lookVars(L) as React.CSSProperties} data-tone={L.id}>
      <aside ref={side} className="neu an-side">
        <div className="an-brand">
          <span className="an-row" style={{ gap: 7 }}>
            <StarloomMark height={20} />
            <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: '-0.025em' }}>Starloom</span>
          </span>
          <span className="neu an-brand-tag">Admin</span>
        </div>
        <div className="neu-pressed neu-field neu-concave an-search">
          <IconSearch size={15} />
          <span>Search</span>
          <kbd className="neu">⌘K</kbd>
        </div>
        <div className="an-group">Overview</div>
        <div ref={nav} className="an-navs">
        <span ref={blob} className="neu-pressed neu-concave an-blob" />
        <div className="an-nav">
          {SECTIONS.map(({ id, label, Icon }) => (
            <button key={id} type="button" data-nav={id} className="an-nav-item" aria-current={active === id ? 'page' : undefined} onClick={() => go(id)}>
              <Icon size={18} />
              {label}
            </button>
          ))}
        </div>
        <div className="an-group">Workspace</div>
        <div className="an-nav">
          {MORE.map(({ id, label, Icon, count }) => (
            <button
              key={label}
              type="button"
              data-nav={id}
              className={`an-nav-item${id ? '' : ' is-off'}`}
              tabIndex={id ? undefined : -1}
              aria-disabled={!id || undefined}
              aria-current={id && active === id ? 'page' : undefined}
              onClick={id && (() => go(id))}
            >
              <Icon size={18} />
              {label}
              {count != null && <span className="neu an-nav-count">{waiting}</span>}
            </button>
          ))}
        </div>
        </div>
        <div className="an-nav" style={{ marginTop: 10 }}>
          <button type="button" className="an-nav-item is-off" tabIndex={-1} aria-disabled>
            <IconSettings size={18} />
            Settings
          </button>
        </div>
        <div className="neu-pressed an-me">
          <span className="neu an-photo">
            <img src={avatar} alt="" />
          </span>
          <div>
            <b>{name}</b>
            <span>Super admin</span>
          </div>
          <span className="an-lamp" style={{ marginLeft: 'auto' }} />
        </div>
      </aside>

      <header ref={top} className="an-top">
        <div className="an-page-title">
          <div ref={title}>
            {active === 'home' ? (
              <>
                <div className="an-h1 an-hello">
                  <IconSun size={26} />
                  Good morning, {name}
                </div>
                <div className="an-sub">Saturday, 19 December · 3 things need you today</div>
              </>
            ) : (
              <>
                <div className="an-h1">{head.title}</div>
                <div className="an-sub">{head.sub}</div>
              </>
            )}
          </div>
        </div>
        <div className="an-tools">
          <button type="button" className="neu neu-convex neu-active-sink an-chip">
            <IconCalendar size={15} />
            Last 30 days
            <IconChevron size={14} />
          </button>
          <button type="button" aria-label={L.id === 'dark' ? 'Light theme' : 'Dark theme'} className="neu neu-convex neu-active-sink an-icon-btn an-theme" onClick={toggleTheme}>
            <IconSun size={18} />
            <IconMoon size={17} />
          </button>
          <button type="button" aria-label="Notifications" className="neu neu-convex neu-active-sink an-icon-btn">
            <IconBell size={17} />
            <i />
          </button>
          {active !== 'home' && <button type="button" className="neu neu-convex neu-active-sink an-chip is-primary">Export</button>}
          <span className="neu an-photo">
            <img src={avatar} alt={name} />
          </span>
        </div>
      </header>

      <div ref={stage} className="an-stage">
        <div className="an-stage-panes">
          {Array.from({ length: PANES }, (_, i) => (
            <div
              key={i}
              ref={(el) => {
                panes.current[i] = el
              }}
              className="neu an-pane"
              style={px(SHEET)}
            >
              {cardOf(i)}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
