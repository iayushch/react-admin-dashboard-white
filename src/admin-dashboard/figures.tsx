import { useRef, useState, type ReactNode } from 'react'
import { TIMING, fmt, smooth, useRise } from './kit'
import { Bead, Crease, Screen, pointerShare, useUid } from './charts'

const clamp = (v: number) => Math.max(0, Math.min(1, v))
/** Item i of n in a staggered rise: its own 0–1 while the whole goes 0–1. */
const part = (p: number, i: number, n: number, spread = 0.6) => clamp(p * (1 + spread) - (i / n) * spread)
/** A colour thinned out into the page's own surface. */
const thin = (color: string, share: number) => `color-mix(in oklab, ${color} ${Math.round(share * 100)}%, var(--an-page))`
const polar = (c: number, r: number, turn: number) => [c + r * Math.sin(turn * Math.PI * 2), c - r * Math.cos(turn * Math.PI * 2)] as const

/** Quiet to busy, in the chart colours: used by the calendar and the week grid. */
const RAMP = [`var(--an-ramp1, ${thin('var(--an-accent2)', 0.24)})`, `var(--an-ramp2, ${thin('var(--an-accent2)', 0.75)})`, 'var(--an-accent)', 'var(--an-accent3)', 'var(--an-accent4)']

/** Left-to-right light on a coloured bar. */
const Gloss = ({ id }: { id: string }) => (
  <linearGradient id={id}>
    <stop offset="0" stopColor="#fff" stopOpacity="0.3" />
    <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
    <stop offset="1" stopColor="#000" stopOpacity="0.14" />
  </linearGradient>
)

/* ═════════════════ a day as a clock ═════════════════ */

/** 24 rods stand round a dial, one per hour. Point at one and the centre reads it out. */
export function DayClock({ hours, size, perDay }: { hours: number[]; size: number; perDay: number }) {
  const C = size / 2
  const IN = size * 0.245
  const OUT = C - 21
  const max = Math.max(...hours)
  const peak = hours.indexOf(max)
  const rods = useRef<(SVGLineElement | null)[]>([])
  const [hover, setHover] = useState<number | null>(null)
  useRise((p) => {
    rods.current.forEach((l, i) => {
      if (!l) return
      const [x, y] = polar(C, IN + 7 + (OUT - IN - 9) * (hours[i] / max) * part(p, i, 24, 1), i / 24)
      l.setAttribute('x2', x.toFixed(2))
      l.setAttribute('y2', y.toFixed(2))
    })
  }, TIMING.draw + 0.45, 0.05, 'power2.out')
  const color = (h: number) => (h < 6 ? 'var(--an-accent5)' : h < 12 ? 'var(--an-accent2)' : h < 18 ? 'var(--an-accent4)' : 'var(--an-accent3)')
  const name = (h: number) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`
  const at = hover ?? peak
  return (
    <div
      className="an-dial"
      style={{ width: size, height: size }}
      onPointerMove={(e) => {
        const { x, y } = pointerShare(e.currentTarget, e.clientX, e.clientY)
        const a = Math.atan2(x - 0.5, 0.5 - y) / (Math.PI * 2)
        setHover(Math.round(((a + 1) % 1) * 24) % 24)
      }}
      onPointerLeave={() => setHover(null)}
    >
      <div className="neu-pressed neu-concave" style={{ inset: 15 }} />
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <g className="an-raised">
          {hours.map((_, i) => {
            const [x, y] = polar(C, IN + 6, i / 24)
            return (
              <line
                key={i}
                ref={(el) => {
                  rods.current[i] = el
                }}
                x1={x}
                y1={y}
                x2={x}
                y2={y}
                strokeWidth={size * 0.036}
                strokeLinecap="round"
                style={{ stroke: color(i), opacity: hover == null || hover === i ? 1 : 0.4, transition: 'opacity .2s' }}
              />
            )
          })}
        </g>
        {[0, 6, 12, 18].map((h) => {
          const [x, y] = polar(C, C - 6, h / 24)
          return (
            <text key={h} className="an-axis" x={x} y={y + 3.5} textAnchor="middle" style={{ fontWeight: 650 }}>
              {h}
            </text>
          )
        })}
      </svg>
      <div className="neu" style={{ inset: C - IN + 3 }}>
        <div>
          <div className="an-note" style={{ marginTop: 0 }}>
            {at === peak ? 'Peak hour' : 'Orders'}
          </div>
          <div className="an-mid" style={{ margin: '3px 0' }}>
            {name(at)}
          </div>
          <div className="an-note" style={{ marginTop: 0 }}>
            {Math.round((hours[at] / 100) * perDay)} orders
          </div>
        </div>
      </div>
    </div>
  )
}

/* ═════════════════ rings, one inside the other ═════════════════ */

export function Rings({ parts, size, children }: { parts: { share: number; color: string }[]; size: number; children?: ReactNode }) {
  const T = 14
  const STEP = T + 4
  const arcs = useRef<(SVGCircleElement | null)[]>([])
  const max = Math.max(...parts.map((p) => p.share))
  // the longest ring is three quarters round; the others keep their proportion to it
  useRise((p) => arcs.current.forEach((c, i) => c?.setAttribute('stroke-dasharray', `${(parts[i].share / max) * 75 * part(p, i, parts.length)} 100`)), TIMING.draw + 0.35, 0.05, 'power3.out')
  return (
    <div className="an-dial" style={{ width: size, height: size }}>
      {parts.map((_, i) => (
        <div key={i} className="neu-pressed" style={{ inset: i * STEP, ['--neu-depth' as string]: 0.4 }}>
          <div className="neu an-ring-land" style={{ inset: T }} />
        </div>
      ))}
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        {parts.map((p, i) => (
          <circle
            key={i}
            ref={(el) => {
              arcs.current[i] = el
            }}
            cx={size / 2}
            cy={size / 2}
            r={size / 2 - i * STEP - T / 2}
            fill="none"
            pathLength={100}
            strokeDasharray="0 100"
            strokeWidth={T - 5}
            strokeLinecap="round"
            style={{ stroke: p.color }}
          />
        ))}
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>{children}</div>
    </div>
  )
}

/* ═════════════════ flow (Sankey) ═════════════════ */

export interface Node {
  label: string
  value: number
  color: string
}

/** Three columns of nodes that all add up to the same total; bands run from each node to the next column. */
export function Flow({ columns, width, height }: { columns: [Node[], Node[], Node[]]; width: number; height: number }) {
  const id = useUid('an-flow')
  const clip = useRef<SVGRectElement>(null)
  const L = 74
  const R = 98
  const N = 9
  const GAP = 8
  const total = columns[0].reduce((s, n) => s + n.value, 0)
  const scale = (height - GAP * (Math.max(...columns.map((c) => c.length)) - 1)) / total
  const xs = [L, (L + width - R - N) / 2, width - R - N]
  const placed = columns.map((col, c) => {
    let y = (height - total * scale - GAP * (col.length - 1)) / 2
    return col.map((n) => {
      const box = { ...n, x: xs[c], y, h: n.value * scale }
      y += box.h + GAP
      return box
    })
  })
  const links = [0, 1].flatMap((c) => {
    const inAt = placed[c + 1].map((n) => n.y)
    return placed[c].flatMap((a, i) => {
      let out = a.y
      return placed[c + 1].map((b, j) => {
        const h = (a.value * b.value * scale) / total
        const [y0, y1] = [out, inAt[j]]
        out += h
        inAt[j] += h
        const x0 = a.x + N
        const m = (x0 + b.x) / 2
        return { key: `${c}-${i}-${j}`, from: a.color, to: b.color, d: `M${x0} ${y0}C${m} ${y0} ${m} ${y1} ${b.x} ${y1}V${y1 + h}C${m} ${y1 + h} ${m} ${y0 + h} ${x0} ${y0 + h}Z` }
      })
    })
  })
  /** Labels keep at least a line's distance from each other. */
  const labelYs = (col: (typeof placed)[number]) => {
    const ys = col.map((n) => n.y + n.h / 2)
    for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + 16)
    const over = ys[ys.length - 1] - (height - 5)
    if (over > 0) for (let i = ys.length - 1, y = height - 5; i >= 0; i--, y -= 16) ys[i] = Math.min(ys[i], y)
    return ys
  }
  useRise((p) => clip.current?.setAttribute('width', String(width * p)), TIMING.draw + 0.5, 0.05, 'power2.inOut')
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} overflow="visible" style={{ display: 'block' }}>
      <defs>
        <clipPath id={`${id}-c`}>
          <rect ref={clip} x="0" y="-10" width="0" height={height + 24} />
        </clipPath>
        {links.map((l) => (
          <linearGradient key={l.key} id={`${id}-${l.key}`}>
            <stop offset="0" style={{ stopColor: l.from }} />
            <stop offset="1" style={{ stopColor: l.to }} />
          </linearGradient>
        ))}
      </defs>
      <g clipPath={`url(#${id}-c)`}>
        <g opacity="0.5">
          {links.map((l) => (
            <path key={l.key} d={l.d} fill={`url(#${id}-${l.key})`} />
          ))}
        </g>
        <g className="an-raised">{placed.flat().map((n) => <rect key={n.label} x={n.x} y={n.y} width={N} height={Math.max(3, n.h)} rx={Math.min(4.5, Math.max(3, n.h) / 2)} style={{ fill: n.color }} />)}</g>
        {placed.map((col, c) => {
          const ys = labelYs(col)
          return col.map((n, i) => (
            <text key={n.label} className={c === 1 ? 'an-halo' : undefined} x={c === 0 ? n.x - 9 : n.x + N + 8} y={ys[i] + 4} textAnchor={c === 0 ? 'end' : 'start'} style={{ fontSize: 11.5 }}>
              <tspan className="an-face-text">{n.label}</tspan>
              <tspan dx="5" style={{ fill: 'var(--neu-text-muted)' }}>
                {fmt.int(n.value)}
              </tspan>
            </text>
          ))
        })}
      </g>
    </svg>
  )
}

/* ═════════════════ forecast ═════════════════ */

/** What happened, then what is likely: the line goes on dashed inside a range that widens with time. */
export function Forecast({ past, next, months, width, height, money }: { past: number[]; next: number[]; months: string[]; width: number; height: number; money: (v: number) => string }) {
  const id = useUid('an-fc')
  const clip = useRef<SVGRectElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  const LEFT = 50
  const TOP = 12
  const pw = width - LEFT - 8
  const ph = height - 24 - TOP
  const all = [...past, ...next]
  const n = all.length
  const now = past.length - 1
  const LO = 500
  const HI = 4000
  const X = (i: number) => LEFT + (i / (n - 1)) * pw
  const Y = (v: number) => TOP + (1 - (v - LO) / (HI - LO)) * ph
  const spread = (i: number) => (i <= now ? 0 : 0.035 + (i - now) * 0.021)
  const band = all.slice(now).map((v, k) => [X(now + k), Y(v * (1 + spread(now + k))), Y(v * (1 - spread(now + k)))] as const)
  const line = smooth(past.map((v, i) => [X(i), Y(v)] as const), 0.16)
  useRise((p) => clip.current?.setAttribute('width', String((pw + 20) * p)), TIMING.draw + 0.45, 0.05, 'power2.inOut')
  const v = hover == null ? 0 : all[hover]
  return (
    <div
      style={{ position: 'relative', width, height }}
      onPointerMove={(e) => {
        const i = Math.round(((pointerShare(e.currentTarget, e.clientX, e.clientY).x * width - LEFT) / pw) * (n - 1))
        setHover(i >= 0 && i < n ? i : null)
      }}
      onPointerLeave={() => setHover(null)}
    >
      <Screen x={LEFT - 6} y={TOP - 9} w={pw + 16} h={ph + 15} />
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} overflow="visible" style={{ position: 'relative' }}>
        <defs>
          <linearGradient id={`${id}-a`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--an-accent)', stopOpacity: 0.34 }} />
            <stop offset="1" style={{ stopColor: 'var(--an-accent)', stopOpacity: 0 }} />
          </linearGradient>
          <linearGradient id={`${id}-b`}>
            <stop offset="0" style={{ stopColor: 'var(--an-accent3)', stopOpacity: 0.45 }} />
            <stop offset="1" style={{ stopColor: 'var(--an-accent4)', stopOpacity: 0.38 }} />
          </linearGradient>
          <clipPath id={`${id}-c`}>
            <rect ref={clip} x={LEFT - 10} y="-20" width="0" height={height + 40} />
          </clipPath>
        </defs>
        {[500, 1500, 2500, 3500].map((t) => (
          <g key={t}>
            <Crease x1={LEFT} x2={LEFT + pw} y={Y(t)} />
            <text className="an-axis" x={LEFT - 11} y={Y(t) + 3.5} textAnchor="end">
              {money(t)}
            </text>
          </g>
        ))}
        {months.map((m, i) =>
          i % 2 === 1 || i === n - 1 ? (
            <text key={i} className="an-axis" x={X(i)} y={height - 4} textAnchor={i === n - 1 ? 'end' : 'middle'}>
              {m}
            </text>
          ) : null,
        )}
        <g clipPath={`url(#${id}-c)`}>
          <path d={`${line}L${X(now)} ${TOP + ph}L${LEFT} ${TOP + ph}Z`} fill={`url(#${id}-a)`} />
          <path d={`${smooth(band.map((b) => [b[0], b[1]] as const))}L${smooth([...band].reverse().map((b) => [b[0], b[2]] as const)).slice(1)}Z`} fill={`url(#${id}-b)`} />
          <path className="an-raised" d={line} fill="none" strokeWidth="3" strokeLinecap="round" style={{ stroke: 'var(--an-accent)' }} />
          <path className="an-raised" d={smooth(all.slice(now).map((a, k) => [X(now + k), Y(a)] as const))} fill="none" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 7" style={{ stroke: 'var(--an-accent3)' }} />
          <line x1={X(now)} x2={X(now)} y1={TOP} y2={TOP + ph} strokeDasharray="2 4" style={{ stroke: 'var(--neu-text-muted)' }} />
          <Bead x={X(now)} y={Y(past[now])} color="var(--an-accent)" />
          <g transform={`translate(${X(now)} ${TOP + 9})`}>
            <rect className="an-bead an-tag" x="-25" y="-11" width="50" height="21" rx="10.5" />
            <text y="3.5" textAnchor="middle" className="an-face-text" style={{ fontSize: 11 }}>
              Today
            </text>
          </g>
        </g>
        {hover != null && <Bead x={X(hover)} y={Y(v)} r={9} color={hover > now ? 'var(--an-accent3)' : 'var(--an-accent)'} />}
      </svg>
      <div className="neu-ground neu-overlay an-tip" data-on={hover != null ? '' : undefined} style={{ left: hover == null ? 0 : hover > n / 2 ? X(hover) - 178 : X(hover) + 16, top: hover == null ? 0 : hover > now ? TOP + ph - 88 : Math.max(0, Y(v) - 20), minWidth: 158 }}>
        {hover != null && (
          <>
            <b>{months[hover]}</b>
            <div className="an-tip-row">
              <span className="an-dot" style={{ background: hover > now ? 'var(--an-accent3)' : 'var(--an-accent)' }} />
              <span className="an-soft">{hover > now ? 'Expected' : 'Revenue'}</span>
              <span>{money(v)}</span>
            </div>
            {hover > now && (
              <div className="an-tip-row">
                <span className="an-soft">Range</span>
                <span>
                  {money(v * (1 - spread(hover)))} – {money(v * (1 + spread(hover)))}
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

/* ═════════════════ gauge ═════════════════ */

/** Three quarters of a dial. The marks outside light up, red to green, as the arc passes them. */
export function Gauge({ share, size, children }: { share: number; size: number; children: ReactNode }) {
  const id = useUid('an-gauge')
  const C = size / 2
  const T = 19
  const r = C - 13 - T / 2
  const MARKS = 41
  const arc = useRef<SVGCircleElement>(null)
  const bead = useRef<HTMLSpanElement>(null)
  const marks = useRef<(SVGLineElement | null)[]>([])
  useRise((p) => {
    arc.current?.setAttribute('stroke-dasharray', `${share * p * 75} 100`)
    const [x, y] = polar(C, r, 0.625 + share * p * 0.75)
    if (bead.current) bead.current.style.transform = `translate(${x - 11}px, ${y - 11}px)`
    marks.current.forEach((m, i) => m && (m.style.opacity = i / (MARKS - 1) <= share * p ? '1' : '0'))
  }, TIMING.draw + 0.5, 0.05, 'power3.out')
  return (
    <div className="an-dial" style={{ width: size, height: size }}>
      <div className="neu-pressed" style={{ inset: 13 }} />
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id={id} x1="1" y1="0.65" x2="0.1" y2="0.2">
            <stop offset="0" style={{ stopColor: 'var(--an-accent2)' }} />
            <stop offset="0.5" style={{ stopColor: 'var(--an-accent)' }} />
            <stop offset="1" style={{ stopColor: 'var(--an-accent5)' }} />
          </linearGradient>
        </defs>
        {Array.from({ length: MARKS }, (_, i) => {
          const t = i / (MARKS - 1)
          const [x1, y1] = polar(C, C - 1.5, 0.625 + t * 0.75)
          const [x2, y2] = polar(C, C - 7.5, 0.625 + t * 0.75)
          const color = t < 0.5 ? `color-mix(in oklab, var(--an-accent4) ${t * 200}%, var(--an-down))` : `color-mix(in oklab, var(--an-up) ${(t - 0.5) * 200}%, var(--an-accent4))`
          return (
            <g key={i} strokeWidth="2.6" strokeLinecap="round">
              <line {...{ x1, y1, x2, y2 }} style={{ stroke: 'var(--an-crease)' }} />
              <line
                ref={(el) => {
                  marks.current[i] = el
                }}
                {...{ x1, y1, x2, y2 }}
                style={{ stroke: color, opacity: 0 }}
              />
            </g>
          )
        })}
        {/* 0.375 turns past three o'clock is the lower left, where the dial starts */}
        <circle ref={arc} cx={C} cy={C} r={r} fill="none" pathLength={100} strokeDasharray="0 100" strokeWidth={T - 7} strokeLinecap="round" stroke={`url(#${id})`} transform={`rotate(135 ${C} ${C})`} />
      </svg>
      <span ref={bead} className="neu-knob neu-lift an-dial-bead" style={{ width: 22, height: 22 }} />
      <div className="neu" style={{ inset: 13 + T }}>
        {children}
      </div>
    </div>
  )
}

/* ═════════════════ radar ═════════════════ */

export function Radar({ rows, width, height }: { rows: { label: string; now: number; before: number }[]; width: number; height: number }) {
  const cx = width / 2
  const cy = height / 2 + 1
  const R = Math.min(height / 2 - 17, width / 2 - 44)
  const n = rows.length
  const now = useRef<SVGPolygonElement>(null)
  const before = useRef<SVGPolygonElement>(null)
  const beads = useRef<(SVGGElement | null)[]>([])
  const at = (i: number, share: number) => [cx + R * share * Math.sin((i / n) * Math.PI * 2), cy - R * share * Math.cos((i / n) * Math.PI * 2)] as const
  const ring = (share: number) => rows.map((_, i) => at(i, share).map((v) => v.toFixed(1)).join(',')).join(' ')
  useRise((p) => {
    const pts = rows.map((r, i) => at(i, (r.now / 100) * part(p, i, n, 0.4)))
    now.current?.setAttribute('points', pts.map((q) => q.join(',')).join(' '))
    pts.forEach((q, i) => beads.current[i]?.setAttribute('transform', `translate(${q[0]} ${q[1]})`))
    before.current?.setAttribute('points', rows.map((r, i) => at(i, (r.before / 100) * p).join(',')).join(' '))
  }, TIMING.draw + 0.35, 0.06, 'back.out(1.3)')
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} overflow="visible" style={{ display: 'block' }}>
      {[1, 0.75, 0.5, 0.25].map((s) => (
        <g key={s} fill="none">
          <polygon points={ring(s)} style={{ stroke: 'var(--an-lit)' }} transform="translate(0.8 1)" strokeWidth="1.4" />
          <polygon points={ring(s)} style={{ stroke: 'var(--an-crease)' }} strokeWidth="1.4" />
        </g>
      ))}
      {rows.map((r, i) => {
        const [x, y] = at(i, 1)
        const [tx, ty] = at(i, 1 + 13 / R)
        const side = Math.abs(tx - cx) < 6 ? 'middle' : tx > cx ? 'start' : 'end'
        return (
          <g key={r.label}>
            <line x1={cx} y1={cy} x2={x} y2={y} style={{ stroke: 'var(--an-crease)' }} />
            <text className="an-axis" x={side === 'middle' ? tx : tx + (side === 'start' ? -4 : 4)} y={ty + 3.5} textAnchor={side} style={{ fontSize: 11 }}>
              {r.label}
            </text>
          </g>
        )
      })}
      <polygon ref={before} strokeWidth="2" strokeLinejoin="round" strokeDasharray="3 4" style={{ fill: 'color-mix(in srgb, var(--an-accent4) 20%, transparent)', stroke: 'var(--an-accent4)' }} />
      <polygon ref={now} className="an-raised" strokeWidth="2.6" strokeLinejoin="round" style={{ fill: 'color-mix(in srgb, var(--an-accent5) 38%, transparent)', stroke: 'var(--an-accent5)' }} />
      {rows.map((r, i) => (
        <g
          key={r.label}
          ref={(el) => {
            beads.current[i] = el
          }}
        >
          <Bead x={0} y={0} r={5.5} color="var(--an-accent5)" />
        </g>
      ))}
    </svg>
  )
}

/* ═════════════════ a year of days ═════════════════ */

const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** 52 weeks as columns, coloured from quiet to busy; the year fills in week by week. */
export function YearGrid({ days, width }: { days: { label: string; month: number; orders: number }[]; width: number }) {
  const LEFT = 28
  const pitch = (width - LEFT) / 52
  const cell = pitch - 2.4
  const TOP = 17
  const height = TOP + pitch * 7
  const clip = useRef<SVGRectElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  const sorted = days.map((d) => d.orders).sort((a, b) => a - b)
  const cuts = [0.22, 0.52, 0.8, 0.95].map((q) => sorted[Math.floor(q * (days.length - 1))])
  const paths = RAMP.map(() => '')
  days.forEach((d, i) => {
    const level = cuts.filter((c) => d.orders > c).length
    paths[level] += `M${(LEFT + Math.floor(i / 7) * pitch + 1.6).toFixed(1)} ${(TOP + (i % 7) * pitch + 1.6).toFixed(1)}h${(cell - 3.2).toFixed(1)}v${(cell - 3.2).toFixed(1)}h${(3.2 - cell).toFixed(1)}z`
  })
  useRise((p) => clip.current?.setAttribute('width', String((width - LEFT + 6) * p)), TIMING.draw + 0.6, 0.05, 'power1.inOut')
  const hx = hover == null ? 0 : LEFT + Math.floor(hover / 7) * pitch + cell / 2
  const hy = hover == null ? 0 : TOP + (hover % 7) * pitch + cell / 2
  return (
    <div
      style={{ position: 'relative', width, height }}
      onPointerMove={(e) => {
        const s = pointerShare(e.currentTarget, e.clientX, e.clientY)
        const w = Math.floor((s.x * width - LEFT) / pitch)
        const d = Math.floor((s.y * height - TOP) / pitch)
        setHover(w >= 0 && w < 52 && d >= 0 && d < 7 ? w * 7 + d : null)
      }}
      onPointerLeave={() => setHover(null)}
    >
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} overflow="visible" style={{ display: 'block' }}>
        <defs>
          <clipPath id="an-year-clip">
            <rect ref={clip} x={LEFT - 3} y={TOP - 4} width="0" height={height} />
          </clipPath>
        </defs>
        {days.map((d, i) =>
          i % 7 === 0 && i > 0 && d.month !== days[i - 7].month && i / 7 < 51 ? (
            <text key={i} className="an-axis" x={LEFT + (i / 7) * pitch} y="9">
              {MONTH[d.month]}
            </text>
          ) : null,
        )}
        {['Mon', 'Wed', 'Fri'].map((d, i) => (
          <text key={d} className="an-axis" x="0" y={TOP + (i * 2 + 1) * pitch + 9}>
            {d}
          </text>
        ))}
        <path d={paths.join('')} strokeWidth="3.2" strokeLinejoin="round" style={{ stroke: 'var(--an-crease)', fill: 'var(--an-crease)', opacity: 0.45 }} />
        <g className="an-raised" clipPath="url(#an-year-clip)">
          {paths.map((d, i) => (
            <path key={i} className={i > 2 ? 'an-hatch' : undefined} d={d} strokeWidth="3.2" strokeLinejoin="round" style={{ stroke: RAMP[i], fill: RAMP[i] }} />
          ))}
        </g>
        {hover != null && <Bead x={hx} y={hy} r={8} color="var(--neu-text)" />}
      </svg>
      <div className="neu-ground neu-overlay an-tip" data-on={hover != null ? '' : undefined} style={{ left: Math.min(Math.max(hx - 60, 0), width - 150), top: hy + 14, minWidth: 120 }}>
        {hover != null && (
          <div className="an-tip-row" style={{ marginTop: 0 }}>
            <b>{days[hover].label}</b>
            <span>{fmt.int(days[hover].orders)} orders</span>
          </div>
        )}
      </div>
    </div>
  )
}
export const RampKey = () => (
  <span className="an-row" style={{ gap: 5 }}>
    <span className="an-note" style={{ marginTop: 0 }}>
      Quiet
    </span>
    {RAMP.map((c) => (
      <span key={c} className="an-dot" style={{ background: c, width: 11, height: 11, borderRadius: 3.5 }} />
    ))}
    <span className="an-note" style={{ marginTop: 0 }}>
      Busy
    </span>
  </span>
)

/* ═════════════════ treemap ═════════════════ */

/** Slabs whose area is their share: the devices on the left in two rows, the plans stacked on the right. */
export function Mix({ devices, plans, width, height, money }: { devices: Node[]; plans: Node[]; width: number; height: number; money: (v: number) => string }) {
  const G = 7
  const sum = (l: Node[]) => l.reduce((s, n) => s + n.value, 0)
  const total = sum(devices) + sum(plans)
  const slabs = useRef<(HTMLDivElement | null)[]>([])
  const out: (Node & { x: number; y: number; w: number; h: number })[] = []
  const left = ((width - G) * sum(devices)) / total
  let y = 0
  for (const row of [
    [devices[0], devices[2]],
    [devices[1], devices[3]],
  ]) {
    const h = ((height - G) * sum(row)) / sum(devices)
    let x = 0
    for (const n of row) {
      const w = ((left - G) * n.value) / sum(row)
      out.push({ ...n, x, y, w, h })
      x += w + G
    }
    y += h + G
  }
  y = 0
  for (const n of plans) {
    const h = ((height - G * (plans.length - 1)) * n.value) / sum(plans)
    out.push({ ...n, x: left + G, y, w: width - left - G, h })
    y += h + G
  }
  useRise((p) => slabs.current.forEach((s, i) => {
    if (!s) return
    const q = part(p, i, out.length, 1)
    s.style.opacity = String(Math.min(1, q * 2))
    s.style.transform = `scale(${0.7 + q * 0.3})`
  }), TIMING.draw + 0.3, 0.05, 'power2.out')
  return (
    <div style={{ position: 'relative', width, height }}>
      {out.map((n, i) => {
        const low = n.h < 34
        return (
          <div
            key={n.label}
            ref={(el) => {
              slabs.current[i] = el
            }}
            className="neu an-slab"
            style={{ ['--neu-surface' as string]: n.color, left: n.x, top: n.y, width: n.w, height: n.h, ...(low ? { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 10px' } : undefined) }}
          >
            {n.label}
            <span>{low || n.w < 100 ? money(n.value) : `${money(n.value)} · ${Math.round((n.value / total) * 100)}%`}</span>
          </div>
        )
      })}
    </div>
  )
}

/* ═════════════════ stream ═════════════════ */

/** Layers that swell and shrink round a middle line, one per channel. */
export function Stream({ layers, labels, width, height }: { layers: { label: string; color: string; weeks: number[] }[]; labels: string[]; width: number; height: number }) {
  const id = useUid('an-stream')
  const clip = useRef<SVGRectElement>(null)
  const body = useRef<SVGGElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  const ph = height - 20
  const mid = ph / 2
  const n = labels.length
  const totals = labels.map((_, i) => layers.reduce((s, l) => s + l.weeks[i], 0))
  const scale = (ph - 16) / Math.max(...totals)
  const X = (i: number) => 6 + (i / (n - 1)) * (width - 12)
  const edge = totals.map((t) => mid - (t * scale) / 2)
  const shapes = layers.map((l) => {
    const top = edge.map((y, i) => [X(i), y] as const)
    l.weeks.forEach((v, i) => (edge[i] += v * scale))
    const bottom = edge.map((y, i) => [X(i), y - 1.6] as const).reverse()
    return `${smooth(top)}L${smooth(bottom).slice(1)}Z`
  })
  useRise((p) => {
    clip.current?.setAttribute('width', String(width * clamp(p * 1.15)))
    body.current?.setAttribute('transform', `translate(0 ${mid}) scale(1 ${(0.35 + 0.65 * p).toFixed(4)}) translate(0 ${-mid})`)
  }, TIMING.draw + 0.55, 0.05, 'power2.inOut')
  const ranked = hover == null ? [] : layers.map((l) => ({ ...l, v: l.weeks[hover] })).sort((a, b) => b.v - a.v).slice(0, 3)
  return (
    <div
      style={{ position: 'relative', width, height }}
      onPointerMove={(e) => setHover(Math.max(0, Math.min(n - 1, Math.round(((pointerShare(e.currentTarget, e.clientX, e.clientY).x * width - 6) / (width - 12)) * (n - 1)))))}
      onPointerLeave={() => setHover(null)}
    >
      <Screen x={-2} y={-3} w={width + 4} h={ph + 6} />
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} overflow="visible" style={{ position: 'relative' }}>
        <defs>
          <clipPath id={`${id}-c`}>
            <rect ref={clip} y="-10" width="0" height={height + 20} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}-c)`}>
          <g ref={body} className="an-raised">
            {shapes.map((d, i) => (
              <path key={i} d={d} style={{ fill: layers[i].color }} />
            ))}
          </g>
        </g>
        {hover != null && <line x1={X(hover)} x2={X(hover)} y1={4} y2={ph - 4} strokeWidth="2" strokeLinecap="round" style={{ stroke: 'var(--neu-text)' }} />}
        {labels.map((l, i) =>
          i % 2 === 1 ? (
            <text key={l} className="an-axis" x={X(i)} y={height - 3} textAnchor={i === n - 1 ? 'end' : 'middle'}>
              {l}
            </text>
          ) : null,
        )}
      </svg>
      <div className="neu-ground neu-overlay an-tip" data-on={hover != null ? '' : undefined} style={{ left: hover == null ? 0 : hover > n / 2 ? X(hover) - 164 : X(hover) + 14, top: 14, minWidth: 150 }}>
        {hover != null && (
          <>
            <b>
              {labels[hover]} · {totals[hover]}K visits
            </b>
            {ranked.map((r) => (
              <div key={r.label} className="an-tip-row">
                <span className="an-dot" style={{ background: r.color }} />
                <span className="an-soft">{r.label}</span>
                <span>{r.v}K</span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  )
}

/* ═════════════════ funnel ═════════════════ */

/** Each step tapers to the size of the next. The widths are compressed, or the last steps could not be seen. */
export function Funnel({ steps, width, height }: { steps: Node[]; width: number; height: number }) {
  const gloss = useUid('an-funnel')
  const cx = width / 2 - 8
  const G = 6
  const h = (height - G * (steps.length - 1)) / steps.length
  const wide = (v: number) => 172 * Math.pow(v / steps[0].value, 0.3)
  const bands = useRef<(SVGGElement | null)[]>([])
  useRise((p) => bands.current.forEach((b, i) => {
    if (!b) return
    const q = part(p, i, steps.length, 1)
    b.setAttribute('transform', `translate(${cx} 0) scale(${Math.max(0.001, q).toFixed(4)} 1) translate(${-cx} 0)`)
  }), TIMING.draw + 0.5, 0.05, 'power3.out')
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} overflow="visible" style={{ display: 'block' }}>
      <defs>
        <Gloss id={gloss} />
      </defs>
      {steps.map((s, i) => {
        const y = i * (h + G)
        const a = wide(s.value) / 2
        const b = i < steps.length - 1 ? wide(steps[i + 1].value) / 2 + 3 : a * 0.86
        const r = 7
        const d = `M${cx - a + r} ${y}H${cx + a - r}Q${cx + a} ${y} ${cx + a - 1} ${y + r}L${cx + b + 1} ${y + h - r}Q${cx + b} ${y + h} ${cx + b - r} ${y + h}H${cx - b + r}Q${cx - b} ${y + h} ${cx - b - 1} ${y + h - r}L${cx - a + 1} ${y + r}Q${cx - a} ${y} ${cx - a + r} ${y}Z`
        return (
          <g key={s.label}>
            {i < steps.length - 1 && <Crease x1={0} x2={width} y={y + h + G / 2 - 0.5} />}
            <g
              ref={(el) => {
                bands.current[i] = el
              }}
              className="an-raised"
            >
              <path d={d} style={{ fill: s.color }} />
              <path d={d} fill={`url(#${gloss})`} />
            </g>
            <text className="an-face-text" x="0" y={y + h / 2 + 4.5} style={{ fontSize: 13 }}>
              {s.label}
            </text>
            <text className="an-face-text" x={width} y={y + h / 2 - 1} textAnchor="end" style={{ fontSize: 14.5 }}>
              {fmt.k(s.value)}
            </text>
            <text className="an-axis" x={width} y={y + h / 2 + 14} textAnchor="end">
              {i ? `${((s.value / steps[i - 1].value) * 100).toFixed(0)}% of the last` : 'all visitors'}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/* ═════════════════ bubbles ═════════════════ */

/** Balls on a screen: across is what was spent, up is what each dollar brought back, size is the revenue. */
export function Bubbles({ items, width, height }: { items: { label: string; spend: number; back: number; color: string; side: 'above' | 'below' | 'left' | 'right' }[]; width: number; height: number }) {
  const id = useUid('an-ball')
  const LEFT = 26
  const pw = width - LEFT
  const ph = height - 20
  const X = (v: number) => LEFT + (v / 100) * pw
  const Y = (v: number) => 4 + (1 - v / 11) * (ph - 8)
  const balls = useRef<(SVGGElement | null)[]>([])
  useRise((p) => balls.current.forEach((b, i) => b?.setAttribute('transform', `translate(${X(items[i].spend)} ${Y(items[i].back)}) scale(${Math.max(0.001, part(p, i, items.length, 0.8)).toFixed(4)})`)), TIMING.draw + 0.4, 0.06, 'back.out(1.6)')
  return (
    <div style={{ position: 'relative', width, height }}>
      <Screen x={LEFT} y={0} w={pw} h={ph} />
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} overflow="visible" style={{ position: 'relative' }}>
        <defs>
          <radialGradient id={id} cx="0.33" cy="0.27" r="0.8">
            <stop offset="0" stopColor="#fff" stopOpacity="0.6" />
            <stop offset="0.4" stopColor="#fff" stopOpacity="0.06" />
            <stop offset="1" stopColor="#000" stopOpacity="0.26" />
          </radialGradient>
        </defs>
        {[2, 5, 8].map((t) => (
          <g key={t}>
            <Crease x1={LEFT + 6} x2={width - 6} y={Y(t)} />
            <text className="an-axis" x={LEFT - 7} y={Y(t) + 3.5} textAnchor="end">
              {t}×
            </text>
          </g>
        ))}
        {[0, 25, 50, 75].map((t) => (
          <text key={t} className="an-axis" x={X(t) + (t ? 0 : 8)} y={height - 3} textAnchor="middle">
            ${t}K
          </text>
        ))}
        {items.map((c, i) => {
          const r = Math.sqrt(c.spend * c.back) * 1.12
          const [x, y, anchor] = ({ above: [0, -r - 6, 'middle'], below: [0, r + 14, 'middle'], left: [-r - 6, 4, 'end'], right: [r + 6, 4, 'start'] } as const)[c.side]
          return (
            <g
              key={c.label}
              ref={(el) => {
                balls.current[i] = el
              }}
            >
              <g className="an-raised">
                <circle r={r} style={{ fill: c.color }} />
                <circle r={r} fill={`url(#${id})`} />
              </g>
              <text className="an-face-text an-halo-soft" x={x} y={y} textAnchor={anchor} style={{ fontSize: 11 }}>
                {c.label}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/* ═════════════════ a week by the hour ═════════════════ */

export function WeekGrid({ rows, width, height }: { rows: number[][]; width: number; height: number }) {
  const LEFT = 30
  const px = (width - LEFT) / 12
  const py = (height - 18) / 7
  const cells = useRef<(SVGRectElement | null)[]>([])
  let best = [0, 0]
  rows.forEach((r, d) => r.forEach((v, s) => v > rows[best[0]][best[1]] && (best = [d, s])))
  useRise((p) => cells.current.forEach((c, i) => {
    if (!c) return
    c.style.opacity = String(part(p, (i % 12) + Math.floor(i / 12), 18, 1.4))
  }), TIMING.draw + 0.5, 0.05, 'power1.out')
  /** Between two colours of the ramp, so neighbours differ softly. */
  const shade = (v: number) => {
    const t = v * (RAMP.length - 1)
    const i = Math.min(RAMP.length - 2, Math.floor(t))
    return `color-mix(in oklab, ${RAMP[i + 1]} ${Math.round((t - i) * 100)}%, ${RAMP[i]})`
  }
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} overflow="visible" style={{ display: 'block' }}>
      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => (
        <text key={d} className="an-axis" x="0" y={i * py + py / 2 + 2.5}>
          {d}
        </text>
      ))}
      <g className="an-raised">
        {rows.flatMap((r, d) =>
          r.map((v, s) => (
            <rect
              key={`${d}-${s}`}
              ref={(el) => {
                cells.current[d * 12 + s] = el
              }}
              x={LEFT + s * px + 1.5}
              y={d * py + 1.5}
              width={px - 3}
              height={py - 3}
              rx="5"
              className={v > 0.55 ? 'an-hatch' : undefined}
              style={{ fill: shade(v), opacity: 0 }}
            />
          )),
        )}
      </g>
      <Bead x={LEFT + (best[1] + 0.5) * px} y={(best[0] + 0.5) * py} r={7} color="var(--neu-text)" />
      {['12 am', '6 am', '12 pm', '6 pm'].map((l, i) => (
        <text key={l} className="an-axis" x={LEFT + i * 3 * px + 2} y={height - 2}>
          {l}
        </text>
      ))}
    </svg>
  )
}
