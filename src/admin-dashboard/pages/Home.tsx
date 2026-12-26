import { useRef, useState } from 'react'
import { Bar, Head, Num, Seg, fmt, useRise, TIMING } from '../kit'
import { Ring, TrendChart } from '../charts'
import { DAYS, KPI, ORDERS_RECENT, PRODUCTS, REGIONS, SPARK, TODAY, AI_MODELS, AI_WEEKS } from '../data'
import { IconFinance, IconOrders, IconSpark, IconUsers } from '../icons'
import { Tile } from './Tiles'

function Trend() {
  const [measure, setMeasure] = useState<'revenue' | 'users'>('revenue')
  const bf = DAYS.findIndex((d) => d.label === 'Nov 27')
  return (
    <>
      <Head
        title={measure === 'revenue' ? 'Revenue' : 'Daily active users'}
        note="Last 30 days · by day"
        right={
          <Seg
            value={measure}
            name="trend"
            onChange={setMeasure}
            options={[
              { id: 'revenue', label: 'Revenue' },
              { id: 'users', label: 'Users' },
            ]}
          />
        }
      />
      <div style={{ marginTop: 14 }}>
        <TrendChart
          width={704}
          height={222}
          active={measure}
          labels={DAYS.map((d) => d.label)}
          mark={{ index: bf, text: 'Black Friday' }}
          series={[
            { id: 'revenue', values: DAYS.map((d) => d.revenue), format: (v) => fmt.money(v * 1000), tick: (v) => `$${Math.round(v)}K`, color: 'var(--an-accent)' },
            { id: 'users', values: DAYS.map((d) => d.users), format: (v) => fmt.int(v), tick: (v) => `${Math.round(v / 1000)}K`, color: 'var(--an-accent2)' },
          ]}
        />
      </div>
    </>
  )
}

/** Today: progress to the daily goal, three figures and the hours so far. */
function Today() {
  const hours = [2.1, 1.6, 1.2, 1, 1.1, 1.6, 2.6, 3.8, 5.1, 6.2, 6.8, 7.4, 7.9, 8.6, 8.1, 7.2]
  const bars = useRef<(HTMLSpanElement | null)[]>([])
  useRise((p) => bars.current.forEach((b, i) => b && (b.style.transform = `scaleY(${Math.max(0, Math.min(1, p * 1.5 - i * 0.03))})`)), TIMING.draw, 0.1)
  return (
    <>
      <Head
        title="Today"
        note="Saturday, 19 December"
        right={
          <span className="neu an-pill" data-ink="up">
            <span className="an-lamp" />
            Live
          </span>
        }
      />
      <div className="an-row" style={{ gap: 22, marginTop: 14 }}>
        <Ring share={TODAY.revenue / TODAY.goal} size={128} thickness={17}>
          <div>
            <Num value={(TODAY.revenue / TODAY.goal) * 100} format={(v) => `${Math.round(v)}%`} size="mid" />
            <div className="an-note">of daily goal</div>
          </div>
        </Ring>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 11 }}>
          {[
            { label: 'Revenue', v: TODAY.revenue * 1000, f: (v: number) => fmt.money(v), c: 'var(--an-accent)' },
            { label: 'Orders', v: TODAY.orders, f: fmt.int, c: 'var(--an-accent2)' },
            { label: 'Sign-ups', v: TODAY.signups, f: fmt.int, c: 'var(--an-accent3)' },
            { label: 'AI requests', v: TODAY.requests * 1e6, f: (v: number) => fmt.k(v), c: 'var(--an-accent4)' },
          ].map((s, i) => (
            <div key={s.label} className="an-row" style={{ justifyContent: 'space-between' }}>
              <span className="an-row" style={{ gap: 8 }}>
                <span className="an-dot" style={{ background: s.c }} />
                <span className="an-soft">{s.label}</span>
              </span>
              <Num value={s.v} format={s.f} extra={0.03 * i} size="title" />
            </div>
          ))}
        </div>
      </div>
      <div style={{ marginTop: 'auto' }}>
        <div className="an-row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
          <span className="an-note">Revenue by hour</span>
          <span className="an-note">00:00 – now</span>
        </div>
        <div style={{ display: 'flex', gap: 4, alignItems: 'flex-end', height: 52 }}>
          {Array.from({ length: 24 }, (_, i) => (
            <span key={i} className="neu-pressed" style={{ ['--neu-depth' as string]: 0.22, ['--neu-radius' as string]: '6px', flex: 1, height: '100%', padding: 1.5, display: 'flex', alignItems: 'flex-end' }}>
              {i < hours.length && (
                <span
                  ref={(el) => {
                    bars.current[i] = el
                  }}
                  className="an-rod"
                  style={{
                    ['--c' as string]: i === hours.length - 1 ? 'var(--an-accent)' : 'color-mix(in oklab, var(--an-accent) 55%, var(--neu-surface))',
                    width: '100%',
                    height: `${(hours[i] / 8.6) * 100}%`,
                    borderRadius: 4.5,
                    transformOrigin: 'bottom',
                  }}
                />
              )}
            </span>
          ))}
        </div>
      </div>
    </>
  )
}

const STATUS: Record<string, string> = { Paid: 'up', Shipped: 'accent', Refunded: 'down' }

function Orders() {
  return (
    <>
      <Head title="Recent orders" note="4,986 orders in the last 30 days" right={<span className="an-link">View all</span>} />
      <div style={{ marginTop: 6 }}>
        {ORDERS_RECENT.map((o, i) => {
          const p = PRODUCTS[o.product]
          return (
            <div key={o.id} className={`an-row${i < ORDERS_RECENT.length - 1 ? ' neu-line-b' : ''}`} style={{ height: 35 }}>
              <img className="neu an-thumb" src={p.image} alt="" style={{ width: 29, height: 29 }} />
              <div style={{ width: 116, flexShrink: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 12.5, lineHeight: '15px' }}>{p.name}</div>
                <div className="an-note" style={{ marginTop: 0, lineHeight: '14px', fontSize: 11 }}>
                  {o.id} · {o.qty} × ${p.price}
                </div>
              </div>
              <img className="neu an-face" src={o.photo} alt="" />
              <span className="an-soft" style={{ width: 84, flexShrink: 0, fontSize: 12.5 }}>
                {o.who}
              </span>
              <span style={{ width: 44, flexShrink: 0, fontWeight: 650, textAlign: 'right' }}>${(o.qty * p.price).toLocaleString('en-US')}</span>
              <span className="neu an-pill" data-ink={STATUS[o.status]} style={{ marginLeft: 'auto' }}>
                {o.status}
              </span>
              <span className="an-note" style={{ width: 40, flexShrink: 0, textAlign: 'right', marginTop: 0 }}>
                {o.ago}
              </span>
            </div>
          )
        })}
      </div>
    </>
  )
}

function Regions() {
  const colors = ['var(--an-accent)', 'var(--an-accent2)', 'var(--an-accent3)', 'var(--an-accent4)', 'var(--neu-text-muted)']
  return (
    <>
      <Head title="Revenue by region" note="Last 30 days" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 11 }}>
        {REGIONS.map((r, i) => (
          <div key={r.label}>
            <div className="an-row" style={{ justifyContent: 'space-between', marginBottom: 3, lineHeight: '17px' }}>
              <span className="an-soft" style={{ fontSize: 12.5 }}>
                {r.label}
              </span>
              <Num value={r.share} format={(v) => `${Math.round(v)}%`} extra={i * 0.03} size="title" />
            </div>
            <Bar share={r.share / 40} color={colors[i]} extra={0.06 + i * 0.04} />
          </div>
        ))}
      </div>
    </>
  )
}

function AiUsage() {
  const week = AI_WEEKS[AI_WEEKS.length - 1]
  const total = week.reduce((a, b) => a + b, 0)
  const colors = ['var(--an-accent)', 'var(--an-accent2)', 'var(--an-accent3)', 'var(--an-accent4)']
  const segs = useRef<(HTMLSpanElement | null)[]>([])
  useRise((p) => segs.current.forEach((s, i) => s && (s.style.flexGrow = String(Math.max(0.0001, week[i] * p)))), TIMING.draw, 0.1)
  return (
    <>
      <Head
        title="AI assistant"
        note="Today"
        right={
          <span className="neu neu-convex an-ico" style={{ ['--c' as string]: 'var(--an-accent3)' }}>
            <IconSpark size={16} />
          </span>
        }
      />
      <div style={{ marginTop: 12 }}>
        <Num value={TODAY.requests * 1e6} format={(v) => fmt.k(v)} size="big" />
        <span className="an-soft" style={{ marginLeft: 8 }}>
          requests
        </span>
      </div>
      <div className="an-row" style={{ gap: 18, marginTop: 12 }}>
        <div>
          <div className="an-note">Latency p50</div>
          <Num value={412} format={(v) => `${Math.round(v)} ms`} size="title" />
        </div>
        <div>
          <div className="an-note">Cost today</div>
          <Num value={13_940} format={(v) => fmt.money(v)} size="title" />
        </div>
        <div>
          <div className="an-note">Success</div>
          <Num value={99.8} format={(v) => `${v.toFixed(1)}%`} size="title" />
        </div>
      </div>
      <div className="neu-pressed neu-concave an-strip" style={{ height: 14, marginTop: 'auto' }}>
        {week.map((_, i) => (
          <span
            key={i}
            ref={(el) => {
              segs.current[i] = el
            }}
            className="an-rod"
            style={{ flexGrow: 0.0001, flexBasis: 0, ['--c' as string]: colors[i] }}
          />
        ))}
        <span style={{ flexGrow: 0.0001 }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 12px', marginTop: 10 }}>
        {AI_MODELS.map((m, i) => (
          <span key={m} className="an-row" style={{ gap: 7, fontSize: 12 }}>
            <span className="an-dot" style={{ background: colors[i] }} />
            <span className="an-soft">{m}</span>
            <span style={{ marginLeft: 'auto', fontWeight: 600 }}>{Math.round((week[i] / total) * 100)}%</span>
          </span>
        ))}
      </div>
    </>
  )
}

export function homeCards() {
  return [
    <Tile key="rev" icon={<IconFinance size={16} />} label="Revenue" value={KPI.revenue.value} format={(v) => fmt.money(v)} delta={KPI.revenue.delta} spark={SPARK.revenue} />,
    <Tile key="usr" icon={<IconUsers size={16} />} label="Active users" value={KPI.users.value} format={fmt.int} delta={KPI.users.delta} spark={SPARK.users} color="var(--an-accent2)" />,
    <Tile key="ord" icon={<IconOrders size={16} />} label="Orders" value={KPI.orders.value} format={fmt.int} delta={KPI.orders.delta} spark={SPARK.orders} color="var(--an-accent3)" />,
    <Tile key="net" icon={<IconSpark size={16} />} label="Net profit" value={KPI.net.value} format={(v) => fmt.money(v)} delta={KPI.net.delta} spark={SPARK.net} color="var(--an-up)" />,
    <Trend key="trend" />,
    <Today key="today" />,
    <Orders key="orders" />,
    <Regions key="regions" />,
    <AiUsage key="ai" />,
  ]
}
