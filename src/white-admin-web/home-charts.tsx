import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { TIMING, smooth, useRise } from './kit'

let uid = 0
const useUid = (p: string) => useRef(`${p}-${++uid}`).current
const share = (el: Element, clientX: number) => {
  const r = el.getBoundingClientRect()
  return (clientX - r.left) / r.width
}
/** A smooth path through the points, drawn backwards and joined on (to close a band between two curves). */
const back = (pts: (readonly [number, number])[]) => smooth([...pts].reverse(), 0.16).replace(/^M/, 'L')

/* ═════════════════ two stacked layers + last month as a thin line ═════════════════ */

export interface StackMode {
  id: string
  /** Lower layer, upper layer (stacked on it), and an optional comparison line for the total. */
  lower: number[]
  upper: number[]
  ghost?: number[]
  names: [string, string, string?]
  colors: [string, string]
  format: (v: number) => string
  tick: (v: number) => string
}

/**
 * Two layers stacked into one smooth total, with last month's total as a thin line over it. Switching the measure
 * re-forms both layers (every point travels); hovering reads both layers, the total and the change on last month.
 */
export function StackChart({ modes, active, labels, width, height, mark }: { modes: StackMode[]; active: string; labels: string[]; width: number; height: number; mark?: { index: number; text: string } }) {
  const id = useUid('wa-stack')
  const LEFT = 44
  const BOTTOM = 22
  const TOP = 6
  const pw = width - LEFT
  const ph = height - BOTTOM - TOP
  const n = labels.length
  const cur = modes.find((m) => m.id === active) ?? modes[0]
  const el = { lower: useRef<SVGPathElement>(null), band: useRef<SVGPathElement>(null), top: useRef<SVGPathElement>(null), seam: useRef<SVGPathElement>(null), ghost: useRef<SVGPathElement>(null), clip: useRef<SVGRectElement>(null), mark: useRef<SVGGElement>(null) }
  const ticks = useRef<(SVGTextElement | null)[]>([])
  const st = useRef({ l0: [] as number[], u0: [] as number[], g0: [] as number[], h0: 1, l1: [] as number[], u1: [] as number[], g1: [] as number[], h1: 1, t: 1, draw: 0 })
  const [hover, setHover] = useState<number | null>(null)

  const top = (m: StackMode) => Math.max(...m.lower.map((v, i) => v + m.upper[i]), ...(m.ghost ?? [0])) * 1.12
  const now = () => {
    const s = st.current
    const lerp = (a: number[], b: number[]) => b.map((v, i) => (a[i] ?? v) + (v - (a[i] ?? v)) * s.t)
    return { l: lerp(s.l0, s.l1), u: lerp(s.u0, s.u1), g: lerp(s.g0, s.g1), hi: s.h0 + (s.h1 - s.h0) * s.t }
  }
  const paint = () => {
    const { l, u, g, hi } = now()
    const X = (i: number) => LEFT + (i / (n - 1)) * pw
    const Y = (v: number) => TOP + (1 - v / hi) * ph
    const lowPts = l.map((v, i) => [X(i), Y(v)] as const)
    const topPts = l.map((v, i) => [X(i), Y(v + u[i])] as const)
    const base = TOP + ph
    el.lower.current?.setAttribute('d', `${smooth(lowPts, 0.16)} L${X(n - 1)} ${base} L${X(0)} ${base}Z`)
    el.band.current?.setAttribute('d', `${smooth(topPts, 0.16)} ${back(lowPts)}Z`)
    el.top.current?.setAttribute('d', smooth(topPts, 0.16))
    el.seam.current?.setAttribute('d', smooth(lowPts, 0.16))
    el.ghost.current?.setAttribute('d', g.length ? smooth(g.map((v, i) => [X(i), Y(v)] as const), 0.16) : '')
    el.ghost.current?.style.setProperty('opacity', g.length ? '1' : '0')
    el.clip.current?.setAttribute('width', String(pw * st.current.draw + 2))
    ticks.current.forEach((t, i) => t && (t.textContent = cur.tick((hi * (4 - i)) / 4)))
    if (el.mark.current && mark) {
      const p = topPts[mark.index]
      el.mark.current.setAttribute('transform', `translate(${p[0]} ${p[1]})`)
      el.mark.current.style.opacity = String(Math.max(0, Math.min(1, (st.current.draw - 0.7) / 0.3)) * (active === modes[0].id ? 1 : 0))
    }
  }

  useLayoutEffect(() => {
    const s = st.current
    const g = cur.ghost ?? []
    if (!s.l1.length) {
      Object.assign(s, { l0: cur.lower, u0: cur.upper, g0: g, h0: top(cur), l1: cur.lower, u1: cur.upper, g1: g, h1: top(cur), t: 1 })
      paint()
      return
    }
    const c = now()
    Object.assign(s, { l0: c.l, u0: c.u, g0: c.g.length ? c.g : g.map(() => 0), h0: c.hi, l1: cur.lower, u1: cur.upper, g1: g.length ? g : c.g.map(() => 0), h1: top(cur), t: 0 })
    const tw = gsap.to(s, { t: 1, duration: 0.75, ease: 'expo.inOut', onUpdate: paint })
    return () => {
      tw.kill()
    }
  }, [active])

  useRise((p) => {
    st.current.draw = p
    paint()
  }, TIMING.draw + 0.25, 0.05, 'power3.out')

  const X = (i: number) => LEFT + (i / (n - 1)) * pw
  const hi = top(cur)
  const hx = hover == null ? 0 : X(hover)
  const total = hover == null ? 0 : cur.lower[hover] + cur.upper[hover]
  const prev = hover == null || !cur.ghost ? null : cur.ghost[hover]

  return (
    <div
      style={{ position: 'relative', width, height }}
      onPointerMove={(e) => {
        const i = Math.round(((share(e.currentTarget, e.clientX) * width - LEFT) / pw) * (n - 1))
        setHover(i >= 0 && i < n ? i : null)
      }}
      onPointerLeave={() => setHover(null)}
    >
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} overflow="visible">
        <defs>
          <linearGradient id={`${id}-a`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: cur.colors[0], stopOpacity: 0.5, transition: 'stop-color .5s' }} />
            <stop offset="1" style={{ stopColor: cur.colors[0], stopOpacity: 0.12, transition: 'stop-color .5s' }} />
          </linearGradient>
          <linearGradient id={`${id}-b`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: cur.colors[1], stopOpacity: 0.42, transition: 'stop-color .5s' }} />
            <stop offset="1" style={{ stopColor: cur.colors[1], stopOpacity: 0.16, transition: 'stop-color .5s' }} />
          </linearGradient>
          <clipPath id={`${id}-clip`}>
            <rect ref={el.clip} x={LEFT - 2} y="-10" width="0" height={height + 20} />
          </clipPath>
        </defs>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <line className="wa-grid" x1={LEFT} x2={width} y1={TOP + (ph * i) / 4} y2={TOP + (ph * i) / 4} />
            <text
              ref={(t) => {
                ticks.current[i] = t
              }}
              className="wa-axis"
              x={LEFT - 10}
              y={TOP + (ph * i) / 4 + 3.5}
              textAnchor="end"
            />
          </g>
        ))}
        {labels.map((l, i) =>
          i % 5 === 0 || i === n - 1 ? (
            <text key={l} className="wa-axis" x={X(i)} y={height - 4} textAnchor={i === n - 1 ? 'end' : 'middle'}>
              {l}
            </text>
          ) : null,
        )}
        <g clipPath={`url(#${id}-clip)`}>
          <path ref={el.lower} fill={`url(#${id}-a)`} />
          <path ref={el.band} fill={`url(#${id}-b)`} />
          <path ref={el.seam} fill="none" style={{ stroke: cur.colors[0], transition: 'stroke .5s' }} strokeWidth="1.6" />
          <path ref={el.top} fill="none" style={{ stroke: cur.colors[1], transition: 'stroke .5s' }} strokeWidth="2.4" strokeLinecap="round" />
          <path ref={el.ghost} fill="none" style={{ stroke: 'var(--wa-ink3)', transition: 'opacity .4s' }} strokeWidth="1.6" strokeLinecap="round" />
        </g>
        {mark && (
          <g ref={el.mark} style={{ opacity: 0 }}>
            <circle r="4.5" style={{ fill: cur.colors[1] }} stroke="var(--wa-base)" strokeWidth="2" />
            <g transform="translate(0 -26)">
              <rect x="-42" y="-11" width="84" height="22" rx="7" style={{ fill: 'var(--wa-glass-strong)', stroke: 'var(--wa-rim)' }} />
              <text x="0" y="4" textAnchor="middle" style={{ fill: 'var(--wa-ink)', fontSize: 11, fontWeight: 600 }}>
                {mark.text}
              </text>
            </g>
          </g>
        )}
        {hover != null && (
          <g pointerEvents="none">
            <line x1={hx} x2={hx} y1={TOP} y2={TOP + ph} style={{ stroke: 'var(--wa-ink3)' }} />
            <circle cx={hx} cy={TOP + (1 - total / hi) * ph} r="4.5" style={{ fill: cur.colors[1] }} stroke="var(--wa-base)" strokeWidth="2" />
            <circle cx={hx} cy={TOP + (1 - cur.lower[hover] / hi) * ph} r="4" style={{ fill: cur.colors[0] }} stroke="var(--wa-base)" strokeWidth="2" />
          </g>
        )}
      </svg>
      <div className="wa-tip" data-on={hover != null ? '' : undefined} style={{ left: hx > width * 0.6 ? hx - 196 : hx + 16, top: 4, minWidth: 180 }}>
        {hover != null && (
          <>
            <b>{labels[hover]}, 2026</b>
            <div className="wa-tip-row">
              <span className="wa-dot" style={{ background: cur.colors[1] }} />
              <span className="wa-soft">{cur.names[1]}</span>
              <span>{cur.format(cur.upper[hover])}</span>
            </div>
            <div className="wa-tip-row">
              <span className="wa-dot" style={{ background: cur.colors[0] }} />
              <span className="wa-soft">{cur.names[0]}</span>
              <span>{cur.format(cur.lower[hover])}</span>
            </div>
            <div className="wa-tip-row" style={{ marginTop: 7, paddingTop: 7, borderTop: '1px solid var(--wa-line)' }}>
              <span className="wa-soft">Total</span>
              <span>{cur.format(total)}</span>
            </div>
            {prev != null && (
              <div className="wa-tip-row">
                <span className="wa-soft">{cur.names[2] ?? 'Before'}</span>
                <span style={{ color: total >= prev ? 'var(--wa-up)' : 'var(--wa-down)' }}>
                  {total >= prev ? '+' : '−'}
                  {Math.abs(((total - prev) / prev) * 100).toFixed(1)}%
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

/* ═════════════════ today against yesterday, hour by hour ═════════════════ */

const HOUR = (h: number) => (h === 0 || h === 24 ? '12 am' : h === 12 ? '12 pm' : h < 12 ? `${h} am` : `${h - 12} pm`)

/**
 * Running totals through the day: today (filled, up to now) racing yesterday (a thin line over the whole day), with
 * the daily goal across. Hovering reads both at that hour.
 */
export function PaceChart({ today, nowHour, yesterday, goal, width, height, money }: { today: number[]; nowHour: number; yesterday: number[]; goal: number; width: number; height: number; money: (k: number) => string }) {
  const id = useUid('wa-pace')
  const LEFT = 40
  const BOTTOM = 20
  const TOP = 8
  const pw = width - LEFT - 4
  const ph = height - BOTTOM - TOP
  const cumY = yesterday.reduce<number[]>((a, v) => [...a, a[a.length - 1] + v], [0])
  const cumT = today.reduce<number[]>((a, v) => [...a, a[a.length - 1] + v], [0])
  const whole = Math.floor(nowHour)
  const at = (cum: number[], h: number) => {
    const i = Math.min(Math.floor(h), cum.length - 2)
    return cum[i] + (cum[i + 1] - cum[i]) * (h - i)
  }
  const nowV = at([...cumT, cumT[cumT.length - 1]], nowHour)
  const hi = Math.ceil((Math.max(goal, cumY[24]) * 1.08) / 25) * 25
  const X = (h: number) => LEFT + (h / 24) * pw
  const Y = (v: number) => TOP + (1 - v / hi) * ph
  const todayPts = [...cumT.slice(0, whole + 1).map((v, h) => [X(h), Y(v)] as const), [X(nowHour), Y(nowV)] as const]
  const yPts = cumY.map((v, h) => [X(h), Y(v)] as const)
  const todayLine = smooth(todayPts, 0.12)
  const clipT = useRef<SVGRectElement>(null)
  const clipY = useRef<SVGRectElement>(null)
  const nowDot = useRef<SVGGElement>(null)
  const [hover, setHover] = useState<number | null>(null)

  useRise((p) => {
    // yesterday is laid down first, then today runs after it and stops at now
    clipY.current?.setAttribute('width', String(pw * Math.min(1, p * 1.6) + 4))
    clipT.current?.setAttribute('width', String((X(nowHour) - LEFT) * Math.max(0, (p - 0.25) / 0.75) + 6))
    if (nowDot.current) nowDot.current.style.opacity = String(Math.max(0, (p - 0.9) / 0.1))
  }, TIMING.draw + 0.45, 0.06, 'power2.out')

  const h = hover
  const tv = h == null || h > nowHour ? null : at([...cumT, cumT[cumT.length - 1]], h)
  const yv = h == null ? 0 : at(cumY, h)

  return (
    <div
      style={{ position: 'relative', width, height }}
      onPointerMove={(e) => {
        const v = Math.round(((share(e.currentTarget, e.clientX) * width - LEFT) / pw) * 24)
        setHover(v >= 0 && v <= 24 ? v : null)
      }}
      onPointerLeave={() => setHover(null)}
    >
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} overflow="visible">
        <defs>
          <linearGradient id={`${id}-f`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--wa-accent)', stopOpacity: 0.32 }} />
            <stop offset="1" style={{ stopColor: 'var(--wa-accent)', stopOpacity: 0.02 }} />
          </linearGradient>
          <clipPath id={`${id}-t`}>
            <rect ref={clipT} x={LEFT - 3} y="-10" width="0" height={height + 20} />
          </clipPath>
          <clipPath id={`${id}-y`}>
            <rect ref={clipY} x={LEFT - 3} y="-10" width="0" height={height + 20} />
          </clipPath>
        </defs>
        {[0, goal / 2, goal].map((v) => (
          <g key={v}>
            <line className="wa-grid" x1={LEFT} x2={LEFT + pw} y1={Y(v)} y2={Y(v)} />
            <text className="wa-axis" x={LEFT - 8} y={Y(v) + 3.5} textAnchor="end">
              {money(v)}
            </text>
          </g>
        ))}
        {[0, 6, 12, 18, 24].map((hh) => (
          <text key={hh} className="wa-axis" x={X(hh)} y={height - 3} textAnchor={hh === 0 ? 'start' : hh === 24 ? 'end' : 'middle'}>
            {HOUR(hh)}
          </text>
        ))}
        {/* the goal */}
        <line x1={LEFT} x2={LEFT + pw} y1={Y(goal)} y2={Y(goal)} style={{ stroke: 'var(--wa-accent4)' }} strokeWidth="1.4" />
        <text x={LEFT + 6} y={Y(goal) - 6} textAnchor="start" style={{ fill: 'var(--wa-accent4)', fontSize: 10.5, fontWeight: 650 }}>
          Goal {money(goal)}
        </text>
        <g clipPath={`url(#${id}-y)`}>
          <path d={smooth(yPts, 0.12)} fill="none" style={{ stroke: 'var(--wa-ink3)' }} strokeWidth="1.8" strokeLinecap="round" />
        </g>
        <g clipPath={`url(#${id}-t)`}>
          <path d={`${todayLine} L${X(nowHour)} ${Y(0)} L${LEFT} ${Y(0)}Z`} fill={`url(#${id}-f)`} />
          <path d={todayLine} fill="none" style={{ stroke: 'var(--wa-accent)' }} strokeWidth="2.6" strokeLinecap="round" />
        </g>
        <g ref={nowDot} style={{ opacity: 0 }}>
          <line x1={X(nowHour)} x2={X(nowHour)} y1={Y(nowV)} y2={Y(0)} style={{ stroke: 'var(--wa-accent)', opacity: 0.35 }} />
          <circle cx={X(nowHour)} cy={Y(nowV)} r="8" style={{ fill: 'var(--wa-accent)', opacity: 0.18 }} />
          <circle cx={X(nowHour)} cy={Y(nowV)} r="4.5" style={{ fill: 'var(--wa-accent)' }} stroke="var(--wa-base)" strokeWidth="2" />
        </g>
        {h != null && (
          <g pointerEvents="none">
            <line x1={X(h)} x2={X(h)} y1={TOP} y2={Y(0)} style={{ stroke: 'var(--wa-ink3)' }} />
            <circle cx={X(h)} cy={Y(yv)} r="3.5" style={{ fill: 'var(--wa-ink3)' }} />
            {tv != null && <circle cx={X(h)} cy={Y(tv)} r="4" style={{ fill: 'var(--wa-accent)' }} stroke="var(--wa-base)" strokeWidth="2" />}
          </g>
        )}
      </svg>
      <div className="wa-tip" data-on={h != null ? '' : undefined} style={{ left: h != null && X(h) > width * 0.55 ? X(h) - 172 : X(h ?? 0) + 12, top: -4, minWidth: 156 }}>
        {h != null && (
          <>
            <b>By {HOUR(h)}</b>
            {tv != null && (
              <div className="wa-tip-row">
                <span className="wa-dot" style={{ background: 'var(--wa-accent)' }} />
                <span className="wa-soft">Today</span>
                <span>{money(tv)}</span>
              </div>
            )}
            <div className="wa-tip-row">
              <span className="wa-dot" style={{ background: 'var(--wa-ink3)' }} />
              <span className="wa-soft">Yesterday</span>
              <span>{money(yv)}</span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
