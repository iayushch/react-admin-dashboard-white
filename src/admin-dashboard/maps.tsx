import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { TIMING, fmt, useArrival, useRise } from './kit'
import { Bead, MAP_DOTS, Screen, heatOf, pointerShare } from './charts'
import { landDots } from './land'

/* ═════════════════ parcels on their way ═════════════════ */

export interface Hub {
  name: string
  lon: number
  lat: number
  units: number
  color: string
  /** Where its name stands, from the warehouse, so it covers no lane. */
  tag: number[]
}
export interface Lane {
  hub: number
  city: string
  lon: number
  lat: number
  units: number
  /** Seconds a parcel takes on the map, and how far along (0–1) the first one is. */
  trip: number
  at: number
}

const W0 = -170
const LAT0 = 78
const LAT1 = -56

/**
 * Warehouses, lanes and the parcels on them. The lanes draw themselves, then a parcel runs along each one; where it
 * lands the city answers with a ring and `onLand` is told how many have arrived so far.
 */
export function RouteMap({ hubs, lanes, width, height, onLand }: { hubs: Hub[]; lanes: Lane[]; width: number; height: number; onLand?: (landed: number) => void }) {
  const { pace, delay } = useArrival()
  const [hover, setHover] = useState<number | null>(null)
  const lines = useRef<(SVGPathElement | null)[]>([])
  const parcels = useRef<(SVGGElement | null)[]>([])
  const rings = useRef<(SVGCircleElement | null)[]>([])
  const cities = useRef<SVGGElement>(null)
  const land = useRef(onLand)
  land.current = onLand
  const X = (lon: number) => ((lon - W0) / 360) * width
  const Y = (lat: number) => ((LAT0 - lat) / (LAT0 - LAT1)) * height
  const dots = useMemo(() => MAP_DOTS.map(([lon, lat]) => `M${X(lon).toFixed(1)} ${Y(lat).toFixed(1)}h.01`).join(''), [width, height])
  const curves = lanes.map((l) => {
    const h = hubs[l.hub]
    const a = [X(h.lon), Y(h.lat)]
    const b = [X(l.lon), Y(l.lat)]
    const far = Math.hypot(b[0] - a[0], b[1] - a[1])
    return { a, b, c: [(a[0] + b[0]) / 2, Math.max(4, (a[1] + b[1]) / 2 - 14 - far * 0.26)] }
  })

  useRise((p) => {
    lines.current.forEach((l, i) => l && (l.style.strokeDashoffset = String(1 - Math.max(0, Math.min(1, p * 1.7 - (i / lanes.length) * 0.7)))))
    if (cities.current) cities.current.style.opacity = String(Math.max(0, p * 2 - 1))
  }, TIMING.draw + 0.25, 0.05, 'power2.inOut')

  useLayoutEffect(() => {
    const clock = { t: 0 }
    const done = lanes.map(() => 0)
    const paint = () => {
      let landed = 0
      lanes.forEach((l, i) => {
        const run = clock.t / l.trip + l.at
        const trips = Math.floor(run)
        const u = run - trips
        landed += trips
        const { a, b, c } = curves[i]
        const q = 1 - u
        const g = parcels.current[i]
        if (g) {
          g.setAttribute('transform', `translate(${(q * q * a[0] + 2 * q * u * c[0] + u * u * b[0]).toFixed(2)} ${(q * q * a[1] + 2 * q * u * c[1] + u * u * b[1]).toFixed(2)})`)
          g.style.opacity = String(Math.min(1, u * 10, q * 10))
        }
        if (trips > done[i]) {
          done[i] = trips
          const r = rings.current[i]
          if (r) gsap.fromTo(r, { attr: { r: 4 }, opacity: 0.95 }, { attr: { r: 20 }, opacity: 0, duration: 0.8, ease: 'power2.out', overwrite: true })
          land.current?.(landed)
        }
      })
    }
    parcels.current.forEach((g) => g && (g.style.opacity = '0'))
    const run = gsap.to(clock, { t: 3600, duration: 3600, ease: 'none', delay: (delay + 0.55) * pace, onUpdate: paint })
    return () => {
      run.kill()
      rings.current.forEach((r) => r && gsap.killTweensOf(r))
    }
  }, [])

  const h = hover == null ? null : lanes[hover]
  return (
    <div
      style={{ position: 'relative', width, height }}
      onPointerMove={(e) => {
        const s = pointerShare(e.currentTarget, e.clientX, e.clientY)
        let best: number | null = null
        let near = 28 * 28
        curves.forEach(({ b }, i) => {
          const d = (b[0] - s.x * width) ** 2 + (b[1] - s.y * height) ** 2
          if (d < near) {
            near = d
            best = i
          }
        })
        setHover(best)
      }}
      onPointerLeave={() => setHover(null)}
    >
      <Screen x={-6} y={-6} w={width + 12} h={height + 12} />
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} overflow="visible" style={{ position: 'relative', pointerEvents: 'none' }}>
        <path d={dots} style={{ stroke: 'var(--an-lit)' }} strokeWidth={2.8} strokeLinecap="round" transform="translate(0.8 0.9)" />
        <path d={dots} style={{ stroke: 'var(--an-crease)' }} strokeWidth={2.8} strokeLinecap="round" />
        <g className="an-raised">
          {curves.map(({ a, b, c }, i) => (
            <path
              key={i}
              ref={(el) => {
                lines.current[i] = el
              }}
              d={`M${a[0]} ${a[1]}Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`}
              pathLength={1}
              strokeDasharray="1 1"
              fill="none"
              strokeLinecap="round"
              strokeWidth={hover === i ? 3.4 : 2.2}
              style={{ stroke: hubs[lanes[i].hub].color, strokeDashoffset: 1, opacity: hover == null || hover === i ? 1 : 0.35, transition: 'opacity .2s' }}
            />
          ))}
        </g>
        <g ref={cities} style={{ opacity: 0 }}>
          {curves.map(({ b }, i) => (
            <g key={i}>
              <circle
                ref={(el) => {
                  rings.current[i] = el
                }}
                cx={b[0]}
                cy={b[1]}
                r="4"
                fill="none"
                strokeWidth="2"
                style={{ stroke: hubs[lanes[i].hub].color, opacity: 0 }}
              />
              <Bead x={b[0]} y={b[1]} r={5.5} color={hubs[lanes[i].hub].color} />
            </g>
          ))}
        </g>
        {lanes.map((l, i) => (
          <g
            key={i}
            ref={(el) => {
              parcels.current[i] = el
            }}
            style={{ opacity: 0 }}
          >
            <rect className="an-raised" x="-6" y="-6" width="12" height="12" rx="3.5" style={{ fill: hubs[l.hub].color }} />
            <path d="M-6 -1.4h12M0 -6v4.6" stroke="#fff" strokeOpacity="0.75" strokeWidth="1.2" />
          </g>
        ))}
        {hubs.map((hub) => {
          const w = hub.name.length * 6.1 + 52
          return (
            <g key={hub.name} transform={`translate(${X(hub.lon)} ${Y(hub.lat)})`}>
              <Bead x={0} y={0} r={10} color={hub.color} />
              <rect className="an-bead an-tag" x={hub.tag[0] - w / 2} y={hub.tag[1] - 10.5} width={w} height={21} rx={10.5} />
              <text x={hub.tag[0]} y={hub.tag[1] + 4} textAnchor="middle" style={{ fill: 'var(--neu-text)', fontSize: 11, fontWeight: 650 }}>
                {hub.name} <tspan style={{ fill: 'var(--neu-text-muted)' }}>{fmt.int(hub.units)}</tspan>
              </text>
            </g>
          )
        })}
      </svg>
      <div className="neu-ground neu-overlay an-tip" data-on={h ? '' : undefined} style={{ left: h ? (hubs[h.hub].lon > h.lon ? Math.max(X(h.lon) - 182, 0) : Math.min(X(h.lon) + 16, width - 176)) : 0, top: h ? Math.max(Y(h.lat) - 74, 0) : 0 }}>
        {h && (
          <>
            <b>{h.city}</b>
            <div className="an-tip-row">
              <span className="an-dot" style={{ background: hubs[h.hub].color }} />
              <span className="an-soft">Units, 30 days</span>
              <span>{fmt.int(h.units)}</span>
            </div>
            <div className="an-tip-row">
              <span className="an-soft">Ships from</span>
              <span>{hubs[h.hub].name}</span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/* ═════════════════ globe ═════════════════ */

const RAD = Math.PI / 180
type Vec = [number, number, number]
const vec = (lon: number, lat: number): Vec => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)]

const GLOBE_DOTS = landDots(3, true)
const GLOBE_VECS = GLOBE_DOTS.map(([lon, lat]) => vec(lon, lat))
/** Meridians and parallels, as short runs of points. */
const WIRES: Vec[][] = [
  ...Array.from({ length: 12 }, (_, i) => Array.from({ length: 17 }, (_, k) => vec(i * 30, -80 + k * 10))),
  ...[-60, -30, 0, 30, 60].map((lat) => Array.from({ length: 37 }, (_, k) => vec(k * 10, lat))),
]
const HEAT = [
  { at: 0, color: 'oklch(1 0 0 / 0.5)', width: 3.2 },
  { at: 0.3, color: 'oklch(1 0 0 / 0.95)', width: 3.7 },
  { at: 0.66, color: 'var(--an-hot, oklch(0.88 0.15 88))', width: 4.3 },
]

export interface Place {
  code: string
  name: string
  lon: number
  lat: number
  now: number
}

/**
 * A ball lying in a round socket. It turns until the active place faces you; `onDone` is called when it has rested
 * there for a moment, so the page can hand it the next one.
 */
export function Globe({ places, active, size, heat, onDone }: { places: Place[]; active: number; size: number; heat: { lon: number; lat: number; users: number }[]; onDone: () => void }) {
  const { pace, delay } = useArrival()
  const C = size / 2
  const R = C - 15
  const levels = useMemo(() => heatOf(heat, GLOBE_DOTS).map((h) => (h >= HEAT[2].at ? 2 : h >= HEAT[1].at ? 1 : 0)), [heat])
  const layers = useRef<(SVGPathElement | null)[]>([])
  const wires = useRef<SVGPathElement>(null)
  const pins = useRef<(SVGGElement | null)[]>([])
  const ring = useRef<SVGCircleElement>(null)
  const view = useRef({ lon: places[active].lon - 150, lat: 5 })
  const born = useRef(true)
  const done = useRef(onDone)
  done.current = onDone

  const paint = () => {
    const { lon, lat } = view.current
    const sl = Math.sin(lon * RAD)
    const cl = Math.cos(lon * RAD)
    const sp = Math.sin(lat * RAD)
    const cp = Math.cos(lat * RAD)
    const turn = ([x, y, z]: Vec): Vec => {
      const x1 = x * cl - z * sl
      const z1 = x * sl + z * cl
      return [x1, y * cp - z1 * sp, y * sp + z1 * cp]
    }
    const out = ['', '', '']
    GLOBE_VECS.forEach((v, i) => {
      const [x, y, z] = turn(v)
      if (z > 0.06) out[levels[i]] += `M${(C + x * R).toFixed(1)} ${(C - y * R).toFixed(1)}h.01`
    })
    layers.current.forEach((l, i) => l?.setAttribute('d', out[i]))
    let w = ''
    for (const line of WIRES) {
      let pen = false
      for (const v of line) {
        const [x, y, z] = turn(v)
        if (z > 0) w += `${pen ? 'L' : 'M'}${(C + x * R).toFixed(1)} ${(C - y * R).toFixed(1)}`
        pen = z > 0
      }
    }
    wires.current?.setAttribute('d', w)
    places.forEach((p, i) => {
      const [x, y, z] = turn(vec(p.lon, p.lat))
      const g = pins.current[i]
      if (!g) return
      g.setAttribute('transform', `translate(${(C + x * R).toFixed(1)} ${(C - y * R).toFixed(1)})`)
      g.style.opacity = String(Math.max(0, Math.min(1, (z - 0.12) * 6)))
    })
  }

  useLayoutEffect(() => {
    const p = places[active]
    const v = view.current
    const first = born.current
    born.current = false
    // the short way round
    const to = v.lon + ((((p.lon - v.lon) % 360) + 540) % 360) - 180
    paint()
    const tl = gsap.timeline({ delay: first ? delay * pace * 0.5 : 0, onComplete: () => done.current() })
    tl.to(v, { lon: to, lat: p.lat * 0.55, duration: (first ? 1.25 : 1) * pace, ease: first ? 'power3.out' : 'power3.inOut', onUpdate: paint })
    if (ring.current) tl.fromTo(ring.current, { attr: { r: 6 }, opacity: 1 }, { attr: { r: 30 }, opacity: 0, duration: 0.9, ease: 'power2.out' }, '-=0.25')
    tl.to({}, { duration: 0.55 })
    return () => {
      tl.kill()
      if (ring.current) ring.current.style.opacity = '0'
    }
  }, [active])

  return (
    <div className="an-globe" style={{ width: size, height: size }}>
      <div className="neu-pressed neu-concave" />
      <div className="an-ball" />
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} overflow="visible">
        <path ref={wires} fill="none" stroke="#fff" strokeOpacity="0.14" strokeWidth="1" />
        {HEAT.map((h, i) => (
          <path
            key={i}
            ref={(el) => {
              layers.current[i] = el
            }}
            fill="none"
            strokeLinecap="round"
            strokeWidth={h.width}
            style={{ stroke: h.color }}
          />
        ))}
        {places.map((p, i) => {
          const on = i === active
          const w = p.name.length * 6.3 + 24
          return (
            <g
              key={p.code}
              ref={(el) => {
                pins.current[i] = el
              }}
            >
              {on && <circle ref={ring} r="6" fill="none" stroke="#fff" strokeWidth="2.4" style={{ opacity: 0 }} />}
              <Bead x={0} y={0} r={on ? 8.5 : 6} color="var(--an-accent3)" />
              {on && (
                <g transform="translate(0 -25)">
                  <rect className="an-bead an-tag" x={-w / 2} y="-11" width={w} height="22" rx="11" />
                  <text y="4" textAnchor="middle" style={{ fill: 'var(--neu-text)', fontSize: 11.5, fontWeight: 650 }}>
                    {p.name}
                  </text>
                </g>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
