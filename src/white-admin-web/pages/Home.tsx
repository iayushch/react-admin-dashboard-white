import { useRef, useState } from 'react'
import { Bar, Head, Num, Seg, fmt, useRise, TIMING } from '../kit'
import { PaceChart, StackChart } from '../home-charts'
import { DAYS, DAY_PLATFORM, DAY_SPLIT, KPI, NOW_HOUR, ORDERS_RECENT, PREV_DAYS, PRODUCTS, REGIONS, SPARK, TODAY, TODAY_HOURS, YESTERDAY_HOURS, AI_MODELS, AI_WEEKS, cumulative } from '../data'
import { IconFinance, IconOrders, IconSpark, IconUsers } from '../icons'
import { Tile } from './Tiles'

function Legend({ color, label, line = false }: { color: string; label: string; line?: boolean }) {
  return (
    <span className="wa-row" style={{ gap: 6, fontSize: 11.5 }}>
      <span style={line ? { width: 14, height: 2, borderRadius: 2, background: color } : { width: 9, height: 9, borderRadius: 3, background: color }} />
      <span className="wa-soft">{label}</span>
    </span>
  )
}

/** Revenue as two stacked layers (subscriptions under devices) against last month; Users splits mobile and web. */
function Trend() {
  const [measure, setMeasure] = useState<'revenue' | 'users'>('revenue')
  const bf = DAYS.findIndex((d) => d.label === 'Nov 27')
  const revenue = measure === 'revenue'
  return (
    <>
      <div className="wa-head">
        <div>
          <div className="wa-title">{revenue ? 'Revenue' : 'Daily active users'}</div>
          <div className="wa-row" style={{ gap: 14, marginTop: 5 }}>
            {revenue ? (
              <>
                <Legend color="var(--wa-accent)" label="Subscriptions" />
                <Legend color="var(--wa-accent3)" label="Devices" />
                <Legend color="var(--wa-ink3)" label="Last month" line />
              </>
            ) : (
              <>
                <Legend color="var(--wa-accent2)" label="Mobile" />
                <Legend color="var(--wa-accent3)" label="Web" />
              </>
            )}
          </div>
        </div>
        <Seg
          value={measure}
          name="trend"
          onChange={setMeasure}
          options={[
            { id: 'revenue', label: 'Revenue' },
            { id: 'users', label: 'Users' },
          ]}
        />
      </div>
      <div style={{ marginTop: 14 }}>
        <StackChart
          width={704}
          height={222}
          active={measure}
          labels={DAYS.map((d) => d.label)}
          mark={{ index: bf, text: 'Black Friday' }}
          modes={[
            {
              id: 'revenue',
              lower: DAY_SPLIT.map((d) => d.subs),
              upper: DAY_SPLIT.map((d) => d.devices),
              ghost: PREV_DAYS,
              names: ['Subscriptions', 'Devices', 'vs last month'],
              colors: ['var(--wa-accent)', 'var(--wa-accent3)'],
              format: (v) => fmt.money(v * 1000),
              tick: (v) => `$${Math.round(v)}K`,
            },
            {
              id: 'users',
              lower: DAY_PLATFORM.map((d) => d.mobile),
              upper: DAY_PLATFORM.map((d) => d.web),
              names: ['Mobile', 'Web'],
              colors: ['var(--wa-accent2)', 'var(--wa-accent3)'],
              format: (v) => fmt.int(v),
              tick: (v) => `${Math.round(v / 1000)}K`,
            },
          ]}
        />
      </div>
    </>
  )
}

/** Today: the running total racing yesterday's, the goal across, and three figures. */
function Today() {
  const cumT = cumulative(TODAY_HOURS)
  const cumY = cumulative(YESTERDAY_HOURS)
  const at = (cum: number[], h: number) => cum[Math.floor(h)] + (cum[Math.floor(h) + 1] - cum[Math.floor(h)]) * (h - Math.floor(h))
  const ahead = ((at([...cumT, cumT[cumT.length - 1]], NOW_HOUR) - at(cumY, NOW_HOUR)) / at(cumY, NOW_HOUR)) * 100
  return (
    <>
      <Head
        title="Today"
        note="Friday, 19 December · until 3:40 pm"
        right={
          <span className="wa-pill" style={{ color: 'var(--wa-up)', background: 'color-mix(in srgb, var(--wa-up) 14%, transparent)' }}>
            <span className="wa-dot" style={{ background: 'var(--wa-up)' }} />
            Live
          </span>
        }
      />
      <div className="wa-row" style={{ gap: 10, marginTop: 12, alignItems: 'center' }}>
        <Num value={TODAY.revenue * 1000} format={(v) => fmt.money(v)} size="big" />
        <span className="wa-pill" style={{ color: 'var(--wa-accent)', background: 'color-mix(in srgb, var(--wa-accent) 12%, transparent)' }}>
          {Math.round((TODAY.revenue / TODAY.goal) * 100)}% of goal
        </span>
        <span className="wa-pill" style={{ color: 'var(--wa-up)', background: 'color-mix(in srgb, var(--wa-up) 13%, transparent)' }}>
          +{ahead.toFixed(1)}% vs yesterday
        </span>
      </div>
      <div style={{ marginTop: 10 }}>
        <PaceChart width={370} height={146} today={TODAY_HOURS} nowHour={NOW_HOUR} yesterday={YESTERDAY_HOURS} goal={TODAY.goal} money={(v) => `$${Math.round(v)}K`} />
      </div>
      <div className="wa-row" style={{ marginTop: 'auto', justifyContent: 'space-between' }}>
        {[
          { label: 'Orders', v: TODAY.orders, f: fmt.int, c: 'var(--wa-accent2)' },
          { label: 'Sign-ups', v: TODAY.signups, f: fmt.int, c: 'var(--wa-accent3)' },
          { label: 'AI requests', v: TODAY.requests * 1e6, f: (v: number) => fmt.k(v), c: 'var(--wa-accent4)' },
        ].map((s, i) => (
          <span key={s.label} className="wa-row" style={{ gap: 7 }}>
            <span className="wa-dot" style={{ background: s.c }} />
            <span className="wa-soft" style={{ fontSize: 12 }}>
              {s.label}
            </span>
            <Num value={s.v} format={s.f} extra={0.03 * i} size="title" />
          </span>
        ))}
      </div>
    </>
  )
}

const STATUS: Record<string, string> = { Paid: 'var(--wa-up)', Shipped: 'var(--wa-accent2)', Refunded: 'var(--wa-down)' }

function Orders() {
  return (
    <>
      <Head title="Recent orders" note="4,986 orders in the last 30 days" right={<span className="wa-label" style={{ color: 'var(--wa-accent)' }}>View all</span>} />
      <div className="wa-rows" style={{ marginTop: 8 }}>
        {ORDERS_RECENT.map((o) => {
          const p = PRODUCTS[o.product]
          return (
            <div key={o.id} className="wa-row" style={{ height: 34 }}>
              <img className="wa-thumb" src={p.image} alt="" style={{ width: 28, height: 28, borderRadius: 8 }} />
              <div style={{ width: 128 }}>
                <div style={{ fontWeight: 600, fontSize: 12.5, lineHeight: '15px' }}>{p.name}</div>
                <div className="wa-note" style={{ marginTop: 0, lineHeight: '14px', fontSize: 11 }}>
                  {o.id} · {o.qty} × ${p.price}
                </div>
              </div>
              <img className="wa-face" src={o.photo} alt="" />
              <span className="wa-soft" style={{ width: 92, fontSize: 12.5 }}>
                {o.who}
              </span>
              <span style={{ width: 60, fontWeight: 650, textAlign: 'right' }}>${(o.qty * p.price).toLocaleString('en-US')}</span>
              <span className="wa-pill" style={{ marginLeft: 'auto', color: STATUS[o.status], background: `color-mix(in srgb, ${STATUS[o.status]} 14%, transparent)` }}>
                {o.status}
              </span>
              <span className="wa-note" style={{ width: 40, textAlign: 'right', marginTop: 0 }}>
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
  const colors = ['var(--wa-accent)', 'var(--wa-accent2)', 'var(--wa-accent3)', 'var(--wa-accent4)', 'var(--wa-ink3)']
  return (
    <>
      <Head title="Revenue by region" note="Last 30 days" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 11 }}>
        {REGIONS.map((r, i) => (
          <div key={r.label}>
            <div className="wa-row" style={{ justifyContent: 'space-between', marginBottom: 4, lineHeight: '17px' }}>
              <span className="wa-soft" style={{ fontSize: 12.5 }}>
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
  const colors = ['var(--wa-accent)', 'var(--wa-accent2)', 'var(--wa-accent3)', 'var(--wa-accent4)']
  const segs = useRef<(HTMLSpanElement | null)[]>([])
  useRise((p) => segs.current.forEach((s, i) => s && (s.style.flexGrow = String(Math.max(0.0001, week[i] * p)))), TIMING.draw, 0.1)
  return (
    <>
      <Head
        title="AI assistant"
        note="Today"
        right={
          <span className="wa-ico" style={{ ['--c' as string]: 'var(--wa-accent3)' }}>
            <IconSpark size={16} />
          </span>
        }
      />
      <div style={{ marginTop: 12 }}>
        <Num value={TODAY.requests * 1e6} format={(v) => fmt.k(v)} size="big" />
        <span className="wa-soft" style={{ marginLeft: 8 }}>
          requests
        </span>
      </div>
      <div className="wa-row" style={{ gap: 18, marginTop: 12 }}>
        <div>
          <div className="wa-note">Latency p50</div>
          <Num value={412} format={(v) => `${Math.round(v)} ms`} size="title" />
        </div>
        <div>
          <div className="wa-note">Cost today</div>
          <Num value={13_940} format={(v) => fmt.money(v)} size="title" />
        </div>
        <div>
          <div className="wa-note">Success</div>
          <Num value={99.8} format={(v) => `${v.toFixed(1)}%`} size="title" />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 3, height: 9, marginTop: 'auto', borderRadius: 99, overflow: 'hidden' }}>
        {week.map((_, i) => (
          <span
            key={i}
            ref={(el) => {
              segs.current[i] = el
            }}
            style={{ flexGrow: 0.0001, flexBasis: 0, background: colors[i], borderRadius: 3 }}
          />
        ))}
        <span style={{ flexGrow: 0.0001 }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 12px', marginTop: 10 }}>
        {AI_MODELS.map((m, i) => (
          <span key={m} className="wa-row" style={{ gap: 7, fontSize: 12 }}>
            <span className="wa-dot" style={{ background: colors[i] }} />
            <span className="wa-soft">{m}</span>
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
    <Tile key="usr" icon={<IconUsers size={16} />} label="Active users" value={KPI.users.value} format={fmt.int} delta={KPI.users.delta} spark={SPARK.users} color="var(--wa-accent2)" />,
    <Tile key="ord" icon={<IconOrders size={16} />} label="Orders" value={KPI.orders.value} format={fmt.int} delta={KPI.orders.delta} spark={SPARK.orders} color="var(--wa-accent3)" />,
    <Tile key="net" icon={<IconSpark size={16} />} label="Net profit" value={KPI.net.value} format={(v) => fmt.money(v)} delta={KPI.net.delta} spark={SPARK.net} color="var(--wa-up)" />,
    <Trend key="trend" />,
    <Today key="today" />,
    <Orders key="orders" />,
    <Regions key="regions" />,
    <AiUsage key="ai" />,
  ]
}
