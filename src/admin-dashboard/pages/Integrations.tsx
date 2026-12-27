import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { StarloomMark } from '../lib/StarloomLogo'
import { Head, Num, fmt, useArrival } from '../kit'
import { Ring } from '../charts'
import { Count, Latency, Uptime } from '../signals'
import { HubGraph, Switch } from '../scenes'
import { APPS, DEPLOY_AT, ERROR_RATE, LATENCY, LATENCY_HOURS, P95, PLAN_REQUESTS, REQUESTS_30, SERVICES, STATUS_CODES, UPTIME, uptimeDay } from '../data'
import { IconCalendar, IconIntegrations, IconReports, IconSpark } from '../icons'
import { appsOn, deliveries } from '../live'
import { Tile } from './Tiles'

/**
 * Every bead on a wire is a request. The ones that come in are written to the webhook list as they land, and a
 * switch really cuts its app off: the wire goes dark, its beads stop and the rate drops.
 */
function Apps() {
  const on = appsOn.use()
  const seen = useRef(0)
  useLayoutEffect(() => {
    appsOn.reset()
    deliveries.reset()
    return () => {
      appsOn.reset()
      deliveries.reset()
    }
  }, [])
  const toggle = (i: number) => appsOn.set((l) => l.map((v, k) => (k === i ? !v : v)))
  const landed = (i: number) => {
    const app = APPS[i]
    if (app.way !== 'in') return
    const n = ++seen.current
    // one in three is listed, or the list would run faster than it can be read
    if (n % 3) return
    const failed = n % 39 === 0
    deliveries.set((l) => [{ id: n, app: i, event: app.events[(n / 3) % app.events.length | 0], code: failed ? 500 : 200, ms: failed ? 2_000 + (n % 7) * 3 : 70 + ((n * 37 + i * 53) % 90) }, ...l].slice(0, 7))
  }
  const rate = APPS.reduce((s, a, i) => s + (on[i] ? a.rate : 0), 0)
  return (
    <>
      <Head
        title="Connected apps"
        note={`${on.filter(Boolean).length} of ${APPS.length} connected · requests on the wire, live`}
        right={
          <span className="neu an-pill" data-ink="up">
            <span className="an-lamp" />
            <Count value={rate} /> a minute
          </span>
        }
      />
      <div style={{ marginTop: 4 }}>
        <HubGraph apps={APPS} on={on} width={464} height={312} onPulse={landed} onToggle={toggle}>
          <StarloomMark height={24} />
        </HubGraph>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 18, rowGap: 4, marginTop: 'auto' }}>
        {APPS.map((a, i) => (
          <div key={a.id} className="an-row" style={{ height: 38, gap: 9 }}>
            <span className={`${on[i] ? 'neu neu-convex' : 'neu-pressed'} an-mark`} style={{ ['--c' as string]: a.color }}>
              {a.mark}
            </span>
            <div style={{ flex: 1, minWidth: 0, opacity: on[i] ? 1 : 0.55, transition: 'opacity .3s' }}>
              <div style={{ fontWeight: 600, fontSize: 12.5, lineHeight: '15px' }}>{a.name}</div>
              <div className="an-note" style={{ marginTop: 0, lineHeight: '14px', fontSize: 11 }}>
                {a.kind} · {on[i] ? `${a.rate}/min` : 'paused'}
              </div>
            </div>
            <Switch on={on[i]} onChange={() => toggle(i)} label={a.name} id={a.id} />
          </div>
        ))}
      </div>
    </>
  )
}

function Speed() {
  return (
    <>
      <Head title="Response time" note="Today, by hour" right={<span className="an-title">p95 {P95} ms</span>} />
      <div className="an-row" style={{ gap: 13, marginTop: 8 }}>
        {LATENCY.map((s) => (
          <span key={s.label} className="an-row an-soft" style={{ gap: 6, fontSize: 11.5 }}>
            <span className="an-dot" style={{ background: s.color }} />
            {s.label}
          </span>
        ))}
      </div>
      <div style={{ marginTop: 'auto' }}>
        <Latency series={LATENCY} labels={LATENCY_HOURS} mark={{ at: DEPLOY_AT, label: 'Deploy' }} width={344} height={148} />
      </div>
    </>
  )
}

function Up() {
  return (
    <>
      <Head title="Uptime" note="Last 45 days, one rod a day" right={<span className="an-title">{UPTIME.toFixed(2)}%</span>} />
      <div style={{ marginTop: 'auto' }}>
        <Uptime services={SERVICES} width={344} day={uptimeDay} />
      </div>
    </>
  )
}

/** The list the wires write to: a delivery appears the moment its bead reaches the hub. */
function Hooks() {
  const { pace } = useArrival()
  const list = deliveries.use()
  const rows = useRef(new Map<number, HTMLDivElement>())
  const known = useRef(new Set(list.map((d) => d.id)))
  useLayoutEffect(() => {
    list.forEach((d) => {
      if (known.current.has(d.id)) return
      known.current.add(d.id)
      const el = rows.current.get(d.id)
      if (el) gsap.fromTo(el, { height: 0, opacity: 0 }, { height: 32, opacity: 1, duration: 0.4 * pace, ease: 'expo.out', clearProps: 'height,opacity' })
    })
  }, [list, pace])
  return (
    <>
      <Head title="Webhooks" note="Deliveries as they land" />
      <div style={{ marginTop: 6, height: 224, overflow: 'hidden' }}>
        {list.map((d) => (
          <div
            key={d.id}
            ref={(el) => {
              if (el) rows.current.set(d.id, el)
              else rows.current.delete(d.id)
            }}
            className="an-hook neu-line-b"
          >
            <span className="neu an-pill" data-ink={d.code < 300 ? 'up' : 'down'} style={{ padding: '0 7px', height: 19 }}>
              {d.code}
            </span>
            <span className="an-dot" style={{ background: APPS[d.app].color }} />
            <code>{d.event}</code>
            <span className="an-soft" style={{ fontSize: 11.5 }}>
              {d.ms >= 1000 ? `${(d.ms / 1000).toFixed(1)} s` : `${d.ms} ms`}
            </span>
          </div>
        ))}
      </div>
    </>
  )
}

function Plan() {
  const used = REQUESTS_30 / PLAN_REQUESTS
  return (
    <>
      <Head title="Plan usage" note={`Scale · ${fmt.k(PLAN_REQUESTS).replace('.00', '')} requests a month`} />
      <div style={{ display: 'grid', placeItems: 'center', margin: 'auto 0' }}>
        <Ring share={used} size={112} thickness={13}>
          <div>
            <Num value={used * 100} format={(v) => `${Math.round(v)}%`} size="mid" />
            <div className="an-note" style={{ marginTop: 3 }}>
              used
            </div>
          </div>
        </Ring>
      </div>
      <div className="neu-pressed an-strip" style={{ height: 13 }}>
        {STATUS_CODES.map((s) => (
          <span key={s.label} className="an-rod" style={{ ['--c' as string]: s.color, flex: `${Math.max(s.share, 5)} 0 0` }} />
        ))}
      </div>
      <div className="an-row" style={{ justifyContent: 'space-between', marginTop: 7, gap: 4 }}>
        {STATUS_CODES.map((s) => (
          <span key={s.label} className="an-row an-soft" style={{ gap: 5, fontSize: 11 }}>
            <span className="an-dot" style={{ background: s.color }} />
            {s.label} {s.share}%
          </span>
        ))}
      </div>
    </>
  )
}

export function integrationCards() {
  return [
    <Tile key="req" icon={<IconIntegrations size={16} />} label="API requests" value={REQUESTS_30} format={fmt.k} delta={12.8} spark={[38, 40, 41, 44, 46, 45, 49, 51, 53, 54.9]} />,
    <Tile key="up" icon={<IconSpark size={16} />} label="Uptime" value={UPTIME} format={(v) => `${v.toFixed(2)}%`} delta={0.1} deltaSuffix=" pt" spark={[99.9, 99.92, 99.91, 99.95, 99.94, 99.96, 99.95, 99.97, 99.97, UPTIME]} color="var(--an-up)" note="all services, 45 days" />,
    <Tile key="p95" icon={<IconCalendar size={16} />} label="Response, p95" value={P95} format={(v) => `${Math.round(v)} ms`} delta={-6.4} good="down" spark={[214, 208, 211, 202, 198, 201, 193, 190, 186, P95]} color="var(--an-accent2)" />,
    <Tile key="err" icon={<IconReports size={16} />} label="Error rate" value={ERROR_RATE} format={(v) => `${v.toFixed(2)}%`} delta={-0.1} good="down" deltaSuffix=" pt" spark={[0.31, 0.28, 0.29, 0.24, 0.22, 0.2, 0.18, 0.16, 0.14, ERROR_RATE]} color="var(--an-accent3)" note="5xx responses" />,
    <Apps key="apps" />,
    <Speed key="speed" />,
    <Up key="up2" />,
    <Hooks key="hooks" />,
    <Plan key="plan" />,
  ]
}
