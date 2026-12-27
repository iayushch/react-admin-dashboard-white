import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import gsap from 'gsap'
import { TIMING, useArrival, useRise } from './kit'
import { MAP_DOTS, Screen, pointerShare, useUid } from './charts'

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v))
const part = (p: number, i: number, n: number, spread = 0.6) => clamp(p * (1 + spread) - (i / n) * spread)
const RAD = Math.PI / 180
const inkOn = (color: string) => `oklch(from ${color} calc((0.67 - l) * 1000) 0 0)`

/** 15.5 → "15:30". */
export const clock = (h: number) => {
  const m = Math.round((((h % 24) + 24) % 24) * 60) % 1440
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}
/** 15.5 → "3:30 pm". */
export const clock12 = (h: number) => {
  const m = Math.round((((h % 24) + 24) % 24) * 60) % 1440
  const hh = Math.floor(m / 60)
  return `${hh % 12 || 12}:${String(m % 60).padStart(2, '0')} ${hh < 12 ? 'am' : 'pm'}`
}

/* ═════════════════ the queue follows the sun ═════════════════ */

export interface Desk {
  name: string
  lon: number
  lat: number
  /** hours ahead of UTC */
  utc: number
  /** local office hours */
  from: number
  to: number
  agents: number
  color: string
  /** where the name stands, from the desk: across, down and how the text is anchored */
  tag: [number, number, 'start' | 'middle' | 'end']
}
export interface TicketCity {
  name: string
  lon: number
  lat: number
  open: number
}

export const deskOpen = (d: Desk, utc: number) => {
  const local = (((utc + d.utc) % 24) + 24) % 24
  return local >= d.from && local < d.to
}
const lonGap = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180)
/** The desk that answers a city at this hour: the nearest one that is at work. */
export const deskFor = (c: { lon: number }, desks: Desk[], utc: number) => {
  let best = -1
  desks.forEach((d, i) => {
    if (deskOpen(d, utc) && (best < 0 || lonGap(d.lon, c.lon) < lonGap(desks[best].lon, c.lon))) best = i
  })
  return best
}

const W0 = -170
const LAT0 = 78
const LAT1 = -56
/** The sun stands over the southern tropic in December. */
const SUN_LAT = -23.4

/**
 * The world at one hour of the day. Land in daylight is lit, the night lies over the rest, and every city's open
 * tickets are wired to the desk that is awake and nearest. Change the hour and the wires re-route.
 */
export function SunMap({ desks, cities, hour, width, height }: { desks: Desk[]; cities: TicketCity[]; hour: number; width: number; height: number }) {
  const id = useUid('an-sun')
  const [hover, setHover] = useState<number | null>(null)
  const X = (lon: number) => ((lon - W0) / 360) * width
  const Y = (lat: number) => ((LAT0 - lat) / (LAT0 - LAT1)) * height
  const land = useMemo(() => MAP_DOTS.map(([lon, lat]) => ({ lon, sin: Math.sin(lat * RAD), cos: Math.cos(lat * RAD), at: `M${X(lon).toFixed(1)} ${Y(lat).toFixed(1)}h.01` })), [width, height])
  // quarter hours are fine enough for the shadow, and keep the work small while the hour is dragged
  const step = Math.round(hour * 4) / 4
  const sunLon = ((((12 - step) * 15 - W0) % 360) + 360) % 360 + W0
  const { day, night, shade } = useMemo(() => {
    let day = ''
    let night = ''
    const sd = Math.sin(SUN_LAT * RAD)
    const cd = Math.cos(SUN_LAT * RAD)
    for (const d of land) {
      if (d.sin * sd + d.cos * cd * Math.cos((d.lon - sunLon) * RAD) > 0) day += d.at
      else night += d.at
    }
    // the night's edge: north of this latitude it is dark (the north pole is in the dark all December)
    let edge = ''
    for (let lon = W0 + 360; lon >= W0; lon -= 4) {
      const lat = Math.atan(-Math.cos((lon - sunLon) * RAD) / Math.tan(SUN_LAT * RAD)) / RAD
      edge += `L${X(lon).toFixed(1)} ${clamp(Y(lat), -20, height + 20).toFixed(1)}`
    }
    return { day, night, shade: `M0 -20L${width} -20${edge}Z` }
  }, [land, sunLon, width, height])
  const owner = cities.map((c) => deskFor(c, desks, hour))
  const load = desks.map((_, i) => cities.reduce((s, c, k) => s + (owner[k] === i ? c.open : 0), 0))
  const wire = (c: TicketCity, d: Desk) => {
    const a = [X(c.lon), Y(c.lat)]
    const b = [X(d.lon), Y(d.lat)]
    const far = Math.hypot(b[0] - a[0], b[1] - a[1])
    return `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${((a[0] + b[0]) / 2).toFixed(1)} ${Math.max(6, (a[1] + b[1]) / 2 - 10 - far * 0.2).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`
  }
  const h = hover == null ? null : cities[hover]
  return (
    <div style={{ position: 'relative', width, height }}>
      <Screen x={-4} y={-4} w={width + 8} h={height + 8} />
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: 'relative', display: 'block', borderRadius: 11 }}>
        <defs>
          <filter id={`${id}-b`} x="-10%" y="-20%" width="120%" height="140%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <radialGradient id={`${id}-s`}>
            <stop offset="0" style={{ stopColor: 'var(--an-accent4)', stopOpacity: 0.55 }} />
            <stop offset="1" style={{ stopColor: 'var(--an-accent4)', stopOpacity: 0 }} />
          </radialGradient>
        </defs>
        <path className="an-night" d={shade} filter={`url(#${id}-b)`} />
        <circle cx={X(sunLon)} cy={Y(SUN_LAT)} r="48" fill={`url(#${id}-s)`} />
        <path className="an-nightland" d={night} fill="none" strokeWidth="3" strokeLinecap="round" />
        <path className="an-daylight" d={day} fill="none" strokeWidth="3.2" strokeLinecap="round" />
        <g fill="none" strokeWidth="1.8" strokeLinecap="round" className="an-raised">
          {cities.map((c, k) => {
            const d = desks[Math.max(0, owner[k])]
            return <path key={c.name} style={{ d: `path("${wire(c, d)}")`, stroke: d.color, opacity: owner[k] < 0 ? 0 : hover == null || hover === k ? 0.9 : 0.3, transition: 'd .55s cubic-bezier(.3,1.2,.4,1), stroke .4s, opacity .2s' }} />
          })}
        </g>
        {cities.map((c, k) => {
          const r = 4.5 + Math.sqrt(c.open) * 1.75
          const color = desks[Math.max(0, owner[k])].color
          return (
            <g key={c.name} transform={`translate(${X(c.lon).toFixed(1)} ${Y(c.lat).toFixed(1)})`} onPointerOver={() => setHover(k)} onPointerOut={() => setHover((v) => (v === k ? null : v))}>
              <circle className="an-raised" r={r} style={{ fill: color, transition: 'fill .4s' }} />
              <text textAnchor="middle" y="3.4" style={{ fontSize: 9.5, fontWeight: 700, fill: inkOn(color), pointerEvents: 'none' }}>
                {c.open}
              </text>
            </g>
          )
        })}
        {desks.map((d, i) => {
          const on = deskOpen(d, hour)
          return (
            <g key={d.name} transform={`translate(${X(d.lon).toFixed(1)} ${Y(d.lat).toFixed(1)})`}>
              <circle className="an-bead" r="10.5" />
              <circle r="5.2" style={{ fill: on ? d.color : 'var(--an-crease)', transition: 'fill .3s' }} />
              <text className="an-face-text an-halo" x={d.tag[0]} y={d.tag[1]} textAnchor={d.tag[2]} style={{ fontSize: 11.5, opacity: on ? 1 : 0.6 }}>
                {d.name}
                {on ? ` · ${load[i]}` : ' · asleep'}
              </text>
            </g>
          )
        })}
        <g transform={`translate(${X(sunLon).toFixed(1)} ${Y(SUN_LAT).toFixed(1)})`}>
          <circle className="an-bead" r="9" />
          <circle r="4.6" style={{ fill: 'var(--an-accent4)' }} />
        </g>
      </svg>
      <div className="neu-ground neu-overlay an-tip" data-on={h ? '' : undefined} style={{ left: h ? clamp(X(h.lon) + (X(h.lon) > width * 0.6 ? -178 : 20), 0, width - 160) : 0, top: h ? clamp(Y(h.lat) - 30, 0, height - 80) : 0, minWidth: 156 }}>
        {h && hover != null && (
          <>
            <b>{h.name}</b>
            <div className="an-tip-row">
              <span className="an-soft">Open tickets</span>
              <span>{h.open}</span>
            </div>
            <div className="an-tip-row">
              <span className="an-soft">Answered from</span>
              <span>{owner[hover] < 0 ? 'nobody' : desks[owner[hover]].name}</span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/** The day as a groove: every desk's shift is a coloured rod above it, and the knob is the hour. Drag it. */
export function DayTrack({ desks, hour, onHour, width }: { desks: Desk[]; hour: number; onHour: (h: number) => void; width: number }) {
  const held = useRef(false)
  const put = (e: React.PointerEvent<HTMLDivElement>) => onHour(Math.round(clamp(pointerShare(e.currentTarget, e.clientX, e.clientY).x) * 96) / 4)
  const X = (h: number) => (h / 24) * width
  const shifts = desks.flatMap((d) => {
    const a = (((d.from - d.utc) % 24) + 24) % 24
    const b = (((d.to - d.utc) % 24) + 24) % 24
    return (a < b ? [[a, b]] : [[a, 24], [0, b]]).map(([from, to]) => ({ from, to, color: d.color, on: deskOpen(d, hour) }))
  })
  return (
    <div
      className="an-track"
      style={{ width }}
      role="slider"
      aria-label="Hour of the day, UTC"
      aria-valuemin={0}
      aria-valuemax={24}
      aria-valuenow={hour}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') onHour(clamp(hour - 0.5, 0, 24))
        if (e.key === 'ArrowRight') onHour(clamp(hour + 0.5, 0, 24))
      }}
      onPointerDown={(e) => {
        held.current = true
        try {
          e.currentTarget.setPointerCapture(e.pointerId)
        } catch {
          /* a pointer that is not a real device cannot be locked to the track */
        }
        put(e)
      }}
      onPointerMove={(e) => held.current && put(e)}
      onPointerUp={() => (held.current = false)}
      onPointerCancel={() => (held.current = false)}
    >
      {shifts.map((s, i) => (
        <span key={i} className="an-rod an-shift" style={{ ['--c' as string]: s.color, left: X(s.from) + 2, width: X(s.to - s.from) - 4, opacity: s.on ? 1 : 0.42 }} />
      ))}
      <span className="neu-pressed neu-concave an-track-groove" />
      <span className="neu-cap neu-cap-lift an-track-knob" style={{ left: X(hour) }} />
      {[0, 6, 12, 18, 24].map((t) => (
        <span key={t} className="an-track-tick" style={{ left: X(t), translate: t === 0 ? '0' : t === 24 ? '-100%' : '-50%' }}>
          {clock(t === 24 ? 0 : t)}
        </span>
      ))}
    </div>
  )
}

/* ═════════════════ a face that shows the score ═════════════════ */

/** A dial with a face: the mouth is drawn from the score, so 94 % smiles and 70 % does not. */
export function FaceDial({ score, size, color }: { score: number; size: number; color: string }) {
  const { pace, delay } = useArrival()
  const id = useUid('an-face')
  const arc = useRef<SVGCircleElement>(null)
  const mouth = useRef<SVGPathElement>(null)
  const eyes = useRef<(SVGEllipseElement | null)[]>([])
  const cheeks = useRef<SVGGElement>(null)
  const shown = useRef(38)
  const first = useRef(true)
  const T = 13
  const r = (size - T) / 2
  const paint = (v: number) => {
    const m = clamp((v - 72) / 22, -1, 1)
    arc.current?.setAttribute('stroke-dasharray', `${clamp(v / 100) * 100} 100`)
    mouth.current?.setAttribute('d', `M32 ${(63 - m * 4).toFixed(2)} Q50 ${(63 + m * 17).toFixed(2)} 68 ${(63 - m * 4).toFixed(2)}`)
    eyes.current.forEach((e) => e?.setAttribute('ry', (5.2 - Math.max(0, m) * 1.5).toFixed(2)))
    if (cheeks.current) cheeks.current.style.opacity = String(clamp((m - 0.35) * 1.2))
  }
  useLayoutEffect(() => {
    paint(shown.current)
    const s = { v: shown.current }
    const t = gsap.to(s, {
      v: score,
      duration: (first.current ? TIMING.draw + 0.5 : 0.5) * pace,
      delay: first.current ? (delay + 0.05) * pace : 0,
      ease: first.current ? 'power3.out' : 'back.out(1.6)',
      onUpdate: () => {
        shown.current = s.v
        paint(s.v)
      },
    })
    first.current = false
    return () => {
      t.kill()
    }
  }, [score, pace, delay])
  return (
    <div className="an-dial" style={{ width: size, height: size }}>
      <div className="neu-pressed" />
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: `oklch(from ${color} calc(l + 0.14) c h)` }} />
            <stop offset="1" style={{ stopColor: color }} />
          </linearGradient>
        </defs>
        <circle ref={arc} cx={size / 2} cy={size / 2} r={r} fill="none" pathLength={100} stroke={`url(#${id})`} strokeWidth={T - 6} strokeLinecap="round" strokeDasharray="0 100" style={{ transition: 'stroke .3s' }} />
      </svg>
      <div className="neu neu-convex" style={{ inset: T }}>
        <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
          <g ref={cheeks} style={{ fill: 'var(--an-accent3)', opacity: 0 }}>
            <circle cx="25" cy="58" r="7" opacity="0.35" />
            <circle cx="75" cy="58" r="7" opacity="0.35" />
          </g>
          {[36, 64].map((x, i) => (
            <ellipse
              key={x}
              ref={(el) => {
                eyes.current[i] = el
              }}
              className="an-face-ink"
              cx={x}
              cy="42"
              rx="4.3"
              ry="5.2"
            />
          ))}
          <path ref={mouth} className="an-face-line" fill="none" strokeWidth="5.4" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  )
}

/* ═════════════════ a switch ═════════════════ */

export function Switch({ on, onChange, label, id }: { on: boolean; onChange: (on: boolean) => void; label: string; id: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className="neu-pressed neu-concave an-switch" onClick={() => onChange(!on)}>
      <span className="neu-cap neu-cap-lift-sm" />
    </button>
  )
}

/* ═════════════════ connected apps ═════════════════ */

export interface App {
  id: string
  name: string
  mark: string
  rate: number
  way: 'in' | 'out'
  color: string
}

/** How long one request takes to cross its wire: busy apps send them close together. */
const tripOf = (rate: number) => 1.1 + 170 / rate

/**
 * The apps stand round the hub, each on its own wire. A bead on a wire is a request, going the way that app's data
 * goes; `onPulse` is told every time one arrives. An app that is switched off sinks into the page and its wire goes dark.
 */
export function HubGraph({ apps, on, width, height, onPulse, onToggle, children }: { apps: App[]; on: boolean[]; width: number; height: number; onPulse?: (app: number, count: number) => void; onToggle: (app: number) => void; children: ReactNode }) {
  const { pace, delay } = useArrival()
  const cx = width / 2
  const cy = height / 2 - 6
  const HUB = 38
  const NODE = 23
  const spots = apps.map((_, i) => {
    const a = (i / apps.length) * Math.PI * 2 - Math.PI / 2 + Math.PI / apps.length
    return [cx + Math.cos(a) * (width / 2 - 34), cy + Math.sin(a) * (height / 2 - 40)] as const
  })
  const curves = spots.map(([x, y]) => {
    const far = Math.hypot(x - cx, y - cy)
    const ux = (cx - x) / far
    const uy = (cy - y) / far
    const a = [x + ux * (NODE + 5), y + uy * (NODE + 5)]
    const b = [cx - ux * (HUB + 6), cy - uy * (HUB + 6)]
    // every wire leans the same way round, like the blades of a fan
    const bend = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.16
    return { a, b, c: [(a[0] + b[0]) / 2 - uy * bend, (a[1] + b[1]) / 2 + ux * bend] }
  })
  const d = curves.map(({ a, b, c }) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`)
  const wires = useRef<(SVGPathElement | null)[]>([])
  const beads = useRef<(SVGGElement | null)[]>([])
  const rings = useRef<(SVGCircleElement | null)[]>([])
  const nodes = useRef<(HTMLButtonElement | null)[]>([])
  const live = useRef(on)
  live.current = on
  const tell = useRef(onPulse)
  tell.current = onPulse

  useRise((p) => {
    wires.current.forEach((w, i) => w && (w.style.strokeDashoffset = String(1 - part(p, i, apps.length, 0.7))))
    nodes.current.forEach((n, i) => n && (n.style.scale = String(0.4 + 0.6 * part(p, i, apps.length, 0.7))) && (n.style.opacity = String(part(p, i, apps.length, 0.7))))
  }, TIMING.draw + 0.2, 0.05, 'power2.out')

  useLayoutEffect(() => {
    const time = { t: 0 }
    const done = apps.map(() => 0)
    let count = 0
    const paint = () => {
      apps.forEach((app, i) => {
        const run = time.t / tripOf(app.rate) + ((i * 37) % 100) / 100
        const trips = Math.floor(run)
        const g = beads.current[i]
        if (!live.current[i]) {
          done[i] = trips
          if (g) g.style.opacity = '0'
          return
        }
        const u = app.way === 'in' ? run - trips : 1 - (run - trips)
        const { a, b, c } = curves[i]
        const q = 1 - u
        if (g) {
          g.setAttribute('transform', `translate(${(q * q * a[0] + 2 * q * u * c[0] + u * u * b[0]).toFixed(2)} ${(q * q * a[1] + 2 * q * u * c[1] + u * u * b[1]).toFixed(2)})`)
          g.style.opacity = String(Math.min(1, u * 9, q * 9))
        }
        if (trips > done[i]) {
          done[i] = trips
          const ring = rings.current[i]
          if (ring) gsap.fromTo(ring, { attr: { r: 4 }, opacity: 0.85 }, { attr: { r: 17 }, opacity: 0, duration: 0.6 * pace, ease: 'power2.out', overwrite: true })
          tell.current?.(i, ++count)
        }
      })
    }
    const t = gsap.to(time, { t: 3600, duration: 3600 * pace, ease: 'none', delay: (delay + 0.5) * pace, onUpdate: paint })
    return () => {
      t.kill()
    }
  }, [pace, delay])

  return (
    <div style={{ position: 'relative', width, height }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', inset: 0 }} fill="none">
        {d.map((path, i) => (
          <g key={i}>
            <path d={path} className="an-crease" strokeWidth="5" strokeLinecap="round" style={{ strokeWidth: 5 }} />
            <path d={path} className="an-crease-lit" strokeLinecap="round" transform="translate(0 1.2)" style={{ strokeWidth: 1.2 }} />
            <path
              ref={(el) => {
                wires.current[i] = el
              }}
              d={path}
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset="1"
              strokeWidth="2.4"
              strokeLinecap="round"
              style={{ stroke: apps[i].color, opacity: on[i] ? 1 : 0, transition: 'opacity .35s' }}
            />
          </g>
        ))}
        {apps.map((app, i) => {
          const end = app.way === 'in' ? curves[i].b : curves[i].a
          return (
            <circle
              key={app.id}
              ref={(el) => {
                rings.current[i] = el
              }}
              cx={end[0]}
              cy={end[1]}
              r="4"
              strokeWidth="2"
              style={{ stroke: app.color, opacity: 0 }}
            />
          )
        })}
        {apps.map((app, i) => (
          <g
            key={app.id}
            ref={(el) => {
              beads.current[i] = el
            }}
            style={{ opacity: 0 }}
          >
            <circle className="an-bead" r="5.4" />
            <circle r="2.6" style={{ fill: app.color }} />
          </g>
        ))}
      </svg>
      <div className="neu neu-convex an-hub" style={{ left: cx - HUB, top: cy - HUB, width: HUB * 2, height: HUB * 2 }}>
        {children}
      </div>
      {apps.map((app, i) => (
        <button
          key={app.id}
          ref={(el) => {
            nodes.current[i] = el
          }}
          type="button"
          aria-pressed={on[i]}
          aria-label={`${app.name}, ${on[i] ? 'connected' : 'paused'}`}
          className={`${on[i] ? 'neu neu-convex' : 'neu-pressed neu-concave'} an-app`}
          style={{ left: spots[i][0] - NODE, top: spots[i][1] - NODE, width: NODE * 2, height: NODE * 2, ['--c' as string]: app.color }}
          onClick={() => onToggle(i)}
        >
          {app.mark}
          <span style={spots[i][1] < cy ? { bottom: '100%', marginBottom: 5 } : { top: '100%', marginTop: 5 }}>{app.name}</span>
        </button>
      ))}
    </div>
  )
}
