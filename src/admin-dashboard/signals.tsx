import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { TIMING, fmt, smooth, useArrival, useRise } from './kit'
import { Bead, Crease, Screen, pointerShare, useUid } from './charts'

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v))
/** Item i of n in a staggered rise: its own 0–1 while the whole goes 0–1. */
const part = (p: number, i: number, n: number, spread = 0.6) => clamp(p * (1 + spread) - (i / n) * spread)
const hourName = (h: number) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`
/** Black or white, whichever reads better on a colour. */
const inkOn = (color: string) => `oklch(from ${color} calc((0.67 - l) * 1000) 0 0)`

/** A figure that follows its value: it counts up when the card arrives and glides to every later value. */
export function Count({ value, format = fmt.int }: { value: number; format?: (v: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const shown = useRef(0)
  const first = useRef(true)
  const f = useRef(format)
  f.current = format
  const { pace, delay } = useArrival()
  useLayoutEffect(() => {
    const s = { v: shown.current }
    const t = gsap.to(s, {
      v: value,
      duration: (first.current ? TIMING.count : 0.45) * pace,
      delay: first.current ? delay * pace : 0,
      ease: 'expo.out',
      onUpdate: () => {
        shown.current = s.v
        if (ref.current) ref.current.textContent = f.current(s.v)
      },
    })
    first.current = false
    return () => {
      t.kill()
    }
  }, [value, pace, delay])
  return <span ref={ref}>{f.current(0)}</span>
}

/* ═════════════════ a day of every channel ═════════════════ */

/** One row per channel, one column per hour; the size of a ball is how many messages come in. */
export function PunchCard({ rows, width, height }: { rows: { label: string; color: string; hours: number[] }[]; width: number; height: number }) {
  const id = useUid('an-punch')
  const LEFT = 78
  const ph = height - 18
  const cw = (width - LEFT) / 24
  const rh = ph / rows.length
  const max = Math.max(...rows.flatMap((r) => r.hours))
  const R = Math.min(cw, rh) / 2 - 2.2
  const radius = (v: number) => (v <= 0 ? 0 : 1.8 + Math.sqrt(v / max) * (R - 1.8))
  const balls = useRef<(SVGCircleElement | null)[]>([])
  const [hover, setHover] = useState<number | null>(null)
  useRise((p) => balls.current.forEach((c, i) => c?.setAttribute('r', (radius(rows[Math.floor(i / 24)].hours[i % 24]) * part(p, i % 24, 24, 1.3)).toFixed(2))), TIMING.draw + 0.5, 0.05, 'power2.out')
  const X = (h: number) => LEFT + (h + 0.5) * cw
  const Y = (r: number) => (r + 0.5) * rh
  const total = hover == null ? 0 : rows.reduce((s, r) => s + r.hours[hover], 0)
  return (
    <div style={{ position: 'relative', width, height }} onPointerMove={(e) => setHover(clamp(Math.floor((pointerShare(e.currentTarget, e.clientX, e.clientY).x * width - LEFT) / cw), 0, 23))} onPointerLeave={() => setHover(null)} onPointerOut={(e) => e.target === e.currentTarget && setHover(null)}>
      <Screen x={LEFT - 4} y={-3} w={width - LEFT + 8} h={ph + 6} />
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} overflow="visible" style={{ position: 'relative' }}>
        <defs>
          {rows.map((r, i) => (
            <radialGradient key={i} id={`${id}-${i}`} cx="0.34" cy="0.28" r="0.85">
              <stop offset="0" style={{ stopColor: `oklch(from ${r.color} calc(l + 0.2) calc(c * 0.8) h)` }} />
              <stop offset="0.5" style={{ stopColor: r.color }} />
              <stop offset="1" style={{ stopColor: `oklch(from ${r.color} calc(l - 0.1) c h)` }} />
            </radialGradient>
          ))}
        </defs>
        {hover != null && <rect x={LEFT + hover * cw + 1} y={1} width={cw - 2} height={ph - 2} rx={cw / 2 - 1} style={{ fill: 'color-mix(in oklab, var(--neu-text) 9%, transparent)' }} />}
        {rows.map((r, i) => (
          <g key={r.label}>
            <circle cx="4" cy={Y(i)} r="4" style={{ fill: r.color }} className="an-raised" />
            <text className="an-axis" x="14" y={Y(i) + 3.7} style={{ fontSize: 11.5, fontWeight: 550 }}>
              {r.label}
            </text>
            {r.hours.map((_, h) => (
              <circle key={h} cx={X(h)} cy={Y(i)} r="1.3" style={{ fill: 'var(--an-crease)' }} />
            ))}
          </g>
        ))}
        <g className="an-raised">
          {rows.flatMap((r, i) =>
            r.hours.map((_, h) => (
              <circle
                key={`${i}-${h}`}
                ref={(el) => {
                  balls.current[i * 24 + h] = el
                }}
                cx={X(h)}
                cy={Y(i)}
                r="0"
                fill={`url(#${id}-${i})`}
                style={{ opacity: hover == null || hover === h ? 1 : 0.45, transition: 'opacity .2s' }}
              />
            )),
          )}
        </g>
        {[0, 3, 6, 9, 12, 15, 18, 21].map((h) => (
          <text key={h} className="an-axis" x={X(h)} y={height - 3} textAnchor="middle">
            {hourName(h)}
          </text>
        ))}
      </svg>
      <div className="neu-ground neu-overlay an-tip" data-on={hover != null ? '' : undefined} style={{ left: hover == null ? 0 : hover > 12 ? X(hover) - cw / 2 - 168 : X(hover) + cw / 2 + 8, top: 6, minWidth: 158 }}>
        {hover != null && (
          <>
            <b>
              {hourName(hover)} · {total} an hour
            </b>
            {rows.map((r) => (
              <div key={r.label} className="an-tip-row">
                <span className="an-dot" style={{ background: r.color }} />
                <span className="an-soft">{r.label}</span>
                <span>{r.hours[hover]}</span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  )
}

/* ═════════════════ mood, day by day ═════════════════ */

/** Good messages stand above the line, bad ones hang below it, on one scale. */
export function MoodBars({ days, width, height }: { days: { label: string; pos: number; neg: number }[]; width: number; height: number }) {
  const ph = height - 18
  const zero = ph * 0.79
  const scale = (zero - 4) / Math.max(...days.map((d) => d.pos))
  const slot = width / days.length
  const bw = Math.min(13, slot * 0.56)
  const groups = useRef<(SVGGElement | null)[]>([])
  const [hover, setHover] = useState<number | null>(null)
  useRise((p) => groups.current.forEach((g, i) => g?.setAttribute('transform', `translate(0 ${zero}) scale(1 ${part(p, i, days.length, 0.8).toFixed(4)}) translate(0 ${-zero})`)), TIMING.draw + 0.3, 0.05, 'power3.out')
  const d = hover == null ? null : days[hover]
  return (
    <div style={{ position: 'relative', width, height }} onPointerMove={(e) => setHover(clamp(Math.floor(pointerShare(e.currentTarget, e.clientX, e.clientY).x * days.length), 0, days.length - 1))} onPointerLeave={() => setHover(null)}>
      <Screen x={-3} y={-3} w={width + 6} h={ph + 6} />
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} overflow="visible" style={{ position: 'relative' }}>
        <Crease x1={5} x2={width - 5} y={zero + 0.5} />
        <g className="an-raised">
          {days.map((day, i) => (
            <g
              key={day.label}
              ref={(el) => {
                groups.current[i] = el
              }}
              style={{ opacity: hover == null || hover === i ? 1 : 0.45, transition: 'opacity .2s' }}
            >
              <rect x={slot * (i + 0.5) - bw / 2} y={zero - 2 - day.pos * scale} width={bw} height={day.pos * scale} rx={bw / 2} style={{ fill: 'var(--an-up)' }} />
              <rect x={slot * (i + 0.5) - bw / 2} y={zero + 3} width={bw} height={Math.max(bw * 0.7, day.neg * scale)} rx={bw / 2} style={{ fill: 'var(--an-down)' }} />
            </g>
          ))}
        </g>
        {days.map((day, i) =>
          i % 4 === 1 ? (
            <text key={day.label} className="an-axis" x={slot * (i + 0.5)} y={height - 2} textAnchor="middle">
              {day.label}
            </text>
          ) : null,
        )}
      </svg>
      <div className="neu-ground neu-overlay an-tip" data-on={d ? '' : undefined} style={{ left: hover == null ? 0 : hover > days.length / 2 ? slot * hover - 150 : slot * (hover + 1) + 6, top: 2, minWidth: 140 }}>
        {d && (
          <>
            <b>{d.label}</b>
            <div className="an-tip-row">
              <span className="an-dot" style={{ background: 'var(--an-up)' }} />
              <span className="an-soft">Positive</span>
              <span>{d.pos}%</span>
            </div>
            <div className="an-tip-row">
              <span className="an-dot" style={{ background: 'var(--neu-text-muted)' }} />
              <span className="an-soft">Neutral</span>
              <span>{100 - d.pos - d.neg}%</span>
            </div>
            <div className="an-tip-row">
              <span className="an-dot" style={{ background: 'var(--an-down)' }} />
              <span className="an-soft">Negative</span>
              <span>{d.neg}%</span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/* ═════════════════ topics, packed ═════════════════ */

interface Topic {
  label: string
  count: number
  delta: number
  color: string
}

/** Balls packed round the biggest one: each takes the free place nearest the middle. */
function pack(items: Topic[], W: number, H: number) {
  const total = items.reduce((s, t) => s + t.count, 0)
  for (let fill = 0.66; fill > 0.2; fill -= 0.02) {
    const k = Math.sqrt((W * H * fill) / (Math.PI * total))
    const out: { x: number; y: number; r: number }[] = []
    const ok = items.every((it) => {
      const r = Math.sqrt(it.count) * k
      let best: { x: number; y: number; r: number } | null = null
      let near = Infinity
      for (let x = r + 3; x <= W - r - 3; x += 2.5)
        for (let y = r + 3; y <= H - r - 3; y += 2.5) {
          // a wide card: a step sideways counts for less than a step up or down
          const far = ((x - W / 2) / 1.7) ** 2 + (y - H / 2) ** 2
          if (far < near && out.every((q) => Math.hypot(q.x - x, q.y - y) >= q.r + r + 3)) {
            near = far
            best = { x, y, r }
          }
        }
      if (best) out.push(best)
      return !!best
    })
    if (ok) return out
  }
  return items.map(() => ({ x: W / 2, y: H / 2, r: 10 }))
}

export function TopicCloud({ items, width, height }: { items: Topic[]; width: number; height: number }) {
  const id = useUid('an-topic')
  const spots = useMemo(() => pack(items, width, height), [items, width, height])
  const balls = useRef<(SVGGElement | null)[]>([])
  const [hover, setHover] = useState<number | null>(null)
  const grown = useRef(items.map(() => 0))
  const paint = (i: number) => balls.current[i]?.setAttribute('transform', `translate(${spots[i].x.toFixed(1)} ${spots[i].y.toFixed(1)}) scale(${Math.max(0.001, grown.current[i]).toFixed(4)})`)
  useRise((p) => items.forEach((_, i) => {
    const q = part(p, i, items.length, 1)
    // a little overshoot as each ball lands
    grown.current[i] = q + Math.sin(q * Math.PI) * 0.12
    paint(i)
  }), TIMING.draw + 0.5, 0.05, 'power2.out')
  const total = items.reduce((s, t) => s + t.count, 0)
  const h = hover == null ? null : items[hover]
  return (
    <div style={{ position: 'relative', width, height }}>
      <Screen x={-3} y={-3} w={width + 6} h={height + 6} />
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} overflow="visible" style={{ position: 'relative' }}>
        <defs>
          <radialGradient id={id} cx="0.33" cy="0.27" r="0.8">
            <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
            <stop offset="0.42" stopColor="#fff" stopOpacity="0.04" />
            <stop offset="1" stopColor="#000" stopOpacity="0.24" />
          </radialGradient>
        </defs>
        {items.map((t, i) => {
          const r = spots[i].r
          const fits = t.label.length * (r > 30 ? 6.4 : 5.5) < r * 2 - 5
          return (
            <g
              key={t.label}
              ref={(el) => {
                balls.current[i] = el
              }}
              onPointerOver={() => setHover(i)}
              onPointerOut={() => setHover((v) => (v === i ? null : v))}
              style={{ cursor: 'default' }}
            >
              <g className="an-raised" style={{ scale: hover === i ? '1.06' : '1', transition: 'scale .25s cubic-bezier(.3,1.5,.5,1)', opacity: hover == null || hover === i ? 1 : 0.6 }}>
                <circle r={r} style={{ fill: t.color }} />
                <circle r={r} fill={`url(#${id})`} />
              </g>
              {fits && (
                <text textAnchor="middle" y={r > 30 ? -1 : 3.8} style={{ fontSize: r > 30 ? 12 : 10, fontWeight: 650, fill: inkOn(t.color), pointerEvents: 'none' }}>
                  {t.label}
                </text>
              )}
              {fits && r > 30 && (
                <text textAnchor="middle" y={14} style={{ fontSize: 11, fontWeight: 550, fill: inkOn(t.color), opacity: 0.85, pointerEvents: 'none' }}>
                  {fmt.int(t.count)}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <div className="neu-ground neu-overlay an-tip" data-on={h ? '' : undefined} style={{ left: hover == null ? 0 : spots[hover].x > width / 2 ? spots[hover].x - spots[hover].r - 158 : spots[hover].x + spots[hover].r + 8, top: hover == null ? 0 : clamp(spots[hover].y - 34, 0, height - 76), minWidth: 146 }}>
        {h && (
          <>
            <b>{h.label}</b>
            <div className="an-tip-row">
              <span className="an-soft">Conversations</span>
              <span>{fmt.int(h.count)}</span>
            </div>
            <div className="an-tip-row">
              <span className="an-soft">Share</span>
              <span>{((h.count / total) * 100).toFixed(0)}%</span>
            </div>
            <div className="an-tip-row">
              <span className="an-soft">vs last month</span>
              <span style={{ color: h.delta > 0 ? 'var(--an-down)' : 'var(--an-up)' }}>
                {h.delta > 0 ? '+' : '−'}
                {Math.abs(h.delta)}%
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/* ═════════════════ response time, three lines ═════════════════ */

export function Latency({ series, labels, mark, width, height }: { series: { label: string; color: string; values: number[] }[]; labels: string[]; mark?: { at: number; label: string }; width: number; height: number }) {
  const id = useUid('an-lat')
  const LEFT = 38
  const ph = height - 20
  const n = labels.length
  const top = Math.ceil(Math.max(...series.flatMap((s) => s.values)) / 200) * 200
  const X = (i: number) => LEFT + 6 + (i / (n - 1)) * (width - LEFT - 12)
  const Y = (v: number) => 6 + (1 - v / top) * (ph - 12)
  const lines = series.map((s) => s.values.map((v, i) => [X(i), Y(v)] as const))
  const clip = useRef<SVGRectElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  useRise((p) => clip.current?.setAttribute('width', String((width - LEFT) * p + 2)), TIMING.draw + 0.5, 0.05, 'power2.inOut')
  const outer = lines[lines.length - 1]
  const band = `${smooth(outer)}L${smooth([...lines[0]].reverse()).slice(1)}Z`
  return (
    <div style={{ position: 'relative', width, height }} onPointerMove={(e) => setHover(clamp(Math.round(((pointerShare(e.currentTarget, e.clientX, e.clientY).x * width - LEFT - 6) / (width - LEFT - 12)) * (n - 1)), 0, n - 1))} onPointerLeave={() => setHover(null)}>
      <Screen x={LEFT} y={0} w={width - LEFT} h={ph} />
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} overflow="visible" style={{ position: 'relative' }}>
        <defs>
          <clipPath id={`${id}-c`}>
            <rect ref={clip} x={LEFT - 1} y="-12" width="0" height={height + 24} />
          </clipPath>
        </defs>
        {[0.25, 0.5, 0.75].map((t) => (
          <g key={t}>
            <Crease x1={LEFT + 6} x2={width - 6} y={Y(top * t)} />
            <text className="an-axis" x={LEFT - 7} y={Y(top * t) + 3.5} textAnchor="end">
              {top * t}
            </text>
          </g>
        ))}
        <text className="an-axis" x={LEFT - 7} y={10} textAnchor="end">
          ms
        </text>
        <g clipPath={`url(#${id}-c)`}>
          <path d={band} style={{ fill: 'color-mix(in oklab, var(--an-accent) 11%, transparent)' }} />
          {mark && <line x1={X(mark.at)} x2={X(mark.at)} y1={20} y2={ph - 5} strokeWidth="1.5" strokeDasharray="2 4" strokeLinecap="round" style={{ stroke: 'var(--neu-text-muted)' }} />}
          <g className="an-raised">
            {lines.map((pts, i) => (
              <path key={i} d={smooth(pts)} fill="none" strokeWidth={i === 1 ? 2.6 : 2} strokeLinecap="round" style={{ stroke: series[i].color }} />
            ))}
          </g>
          {mark && (
            <text className="an-face-text an-halo-soft" x={X(mark.at)} y={15} textAnchor="middle" style={{ fontSize: 10.5 }}>
              {mark.label}
            </text>
          )}
        </g>
        {hover != null && (
          <>
            <line x1={X(hover)} x2={X(hover)} y1={5} y2={ph - 5} strokeWidth="1.5" strokeLinecap="round" style={{ stroke: 'var(--neu-text)' }} />
            {lines.map((pts, i) => (
              <Bead key={i} x={pts[hover][0]} y={pts[hover][1]} r={5.5} color={series[i].color} />
            ))}
          </>
        )}
        {[0, 6, 12, 18, 23].map((h) => (
          <text key={h} className="an-axis" x={X(h)} y={height - 3} textAnchor={h === 23 ? 'end' : h ? 'middle' : 'start'}>
            {labels[h]}
          </text>
        ))}
      </svg>
      <div className="neu-ground neu-overlay an-tip" data-on={hover != null ? '' : undefined} style={{ left: hover == null ? 0 : hover > n / 2 ? X(hover) - 142 : X(hover) + 12, top: ph - 92, minWidth: 128 }}>
        {hover != null && (
          <>
            <b>{labels[hover]}</b>
            {[...series].reverse().map((s) => (
              <div key={s.label} className="an-tip-row">
                <span className="an-dot" style={{ background: s.color }} />
                <span className="an-soft">{s.label}</span>
                <span>{s.values[hover]} ms</span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  )
}

/* ═════════════════ uptime, a rod a day ═════════════════ */

export function Uptime({ services, width, day }: { services: { label: string; days: number[]; up: number }[]; width: number; day: (d: number) => string }) {
  const n = services[0].days.length
  const slot = width / n
  const H = 24
  const rods = useRef<(SVGRectElement | null)[]>([])
  const [hover, setHover] = useState<[number, number] | null>(null)
  useRise((p) => rods.current.forEach((r, i) => {
    if (!r) return
    const q = part(p, i % n, n, 1.4)
    r.setAttribute('transform', `translate(0 ${H / 2}) scale(1 ${q.toFixed(4)}) translate(0 ${-H / 2})`)
  }), TIMING.draw + 0.5, 0.05, 'power3.out')
  const color = (m: number) => (m === 0 ? 'var(--an-up)' : m < 20 ? 'var(--an-accent4)' : 'var(--an-down)')
  const mins = hover ? services[hover[0]].days[hover[1]] : 0
  return (
    <div style={{ position: 'relative', width, display: 'flex', flexDirection: 'column', gap: 11 }}>
      {services.map((s, k) => (
        <div key={s.label}>
          <div className="an-row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
            <span className="an-row" style={{ gap: 7, fontSize: 12.5, fontWeight: 600 }}>
              <span className="an-lamp" style={s.days[n - 1] ? { background: 'var(--an-accent4)', boxShadow: 'none' } : undefined} />
              {s.label}
            </span>
            <span className="an-soft" style={{ fontSize: 12, fontWeight: 600 }}>
              {s.up.toFixed(s.up === 100 ? 0 : 2)}%
            </span>
          </div>
          <svg width={width} height={H} viewBox={`0 0 ${width} ${H}`} overflow="visible" style={{ display: 'block' }} onPointerMove={(e) => setHover([k, clamp(Math.floor(pointerShare(e.currentTarget, e.clientX, e.clientY).x * n), 0, n - 1)])} onPointerLeave={() => setHover(null)}>
            <g className="an-raised">
              {s.days.map((m, d) => (
                <rect
                  key={d}
                  ref={(el) => {
                    rods.current[k * n + d] = el
                  }}
                  x={d * slot + 1.1}
                  y={hover && hover[0] === k && hover[1] === d ? -2 : 0}
                  width={slot - 2.2}
                  height={hover && hover[0] === k && hover[1] === d ? H + 4 : H}
                  rx={(slot - 2.2) / 2}
                  style={{ fill: color(m) }}
                />
              ))}
            </g>
          </svg>
        </div>
      ))}
      <div className="neu-ground neu-overlay an-tip" data-on={hover ? '' : undefined} style={{ left: hover ? clamp(hover[1] * slot - 60, 0, width - 150) : 0, top: hover ? hover[0] * 58.5 - 34 : 0, minWidth: 0, padding: '6px 10px' }}>
        {hover && (
          <span style={{ whiteSpace: 'nowrap' }}>
            <b>{day(hover[1])}</b> · {mins ? `${mins} min ${mins < 20 ? 'slow' : 'down'}` : 'No problems'}
          </span>
        )}
      </div>
    </div>
  )
}
