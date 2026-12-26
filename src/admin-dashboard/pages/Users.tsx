import { Fragment, useRef } from 'react'
import { Bar, Head, Num, fmt, useRise, TIMING } from '../kit'
import { Columns, Donut, HeatMap } from '../charts'
import { CITIES, COHORTS, COUNTRIES, DEVICES, KPI, MAU, SPARK, WEEKLY_SIGNUPS, WEEK_LABELS } from '../data'
import { IconCalendar, IconSpark, IconUsers } from '../icons'
import { Tile } from './Tiles'

function World() {
  return (
    <>
      <Head
        title="Where your users are"
        note="Active users by city · last 30 days"
        right={
          <span className="an-row" style={{ gap: 8 }}>
            <span className="an-note" style={{ marginTop: 0 }}>
              Fewer
            </span>
            <span className="neu-pressed an-bar" style={{ width: 96, height: 10 }}>
              <span className="an-rod" style={{ background: 'linear-gradient(90deg, var(--an-crease), var(--an-accent), var(--an-accent3), var(--an-accent4))' }} />
            </span>
            <span className="an-note" style={{ marginTop: 0 }}>
              More
            </span>
          </span>
        }
      />
      <div style={{ marginTop: 14 }}>
        <HeatMap cities={CITIES} width={760} height={270} format={(c) => fmt.int(c.users)} />
      </div>
    </>
  )
}

function Countries() {
  const max = COUNTRIES[0].users
  return (
    <>
      <Head title="Top countries" note={`${fmt.int(MAU)} active users`} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
        {COUNTRIES.map((c, i) => (
          <div key={c.code}>
            <div className="an-row" style={{ marginBottom: 6 }}>
              <span className="neu an-code">{c.code}</span>
              <span style={{ fontWeight: 550, flex: 1 }}>{c.name}</span>
              <Num value={c.users} format={fmt.int} extra={i * 0.03} size="title" />
              <span className="an-note" style={{ marginTop: 0, width: 44, textAlign: 'right' }}>
                {((c.users / MAU) * 100).toFixed(1)}%
              </span>
            </div>
            <Bar share={c.users / max} extra={0.05 + i * 0.04} color={i === 0 ? 'var(--an-accent)' : 'color-mix(in oklab, var(--an-accent) 62%, var(--neu-surface))'} />
          </div>
        ))}
      </div>
    </>
  )
}

function Signups() {
  return (
    <>
      <Head title="New sign-ups" note="Per week, last 12 weeks" right={<span className="an-title">+{fmt.int(KPI.signups.value)}</span>} />
      <div style={{ marginTop: 10 }}>
        <Columns width={416} height={120} data={WEEKLY_SIGNUPS.map((v) => [v])} colors={['var(--an-accent2)']} labels={WEEK_LABELS} format={(v) => `${v.toFixed(0)}K`} />
      </div>
    </>
  )
}

function Devices() {
  const colors = ['var(--an-accent)', 'var(--an-accent2)', 'var(--an-accent3)', 'var(--an-accent4)']
  return (
    <>
      <Head title="Devices" note="Share of sessions" />
      <div className="an-row" style={{ gap: 16, marginTop: 12 }}>
        <Donut size={112} thickness={17} parts={DEVICES.map((d, i) => ({ value: d.share, color: colors[i] }))}>
          <div>
            <div className="an-title">75%</div>
            <div className="an-note" style={{ marginTop: 0 }}>
              mobile
            </div>
          </div>
        </Donut>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9, flex: 1 }}>
          {DEVICES.map((d, i) => (
            <span key={d.label} className="an-row" style={{ gap: 7, fontSize: 12.5 }}>
              <span className="an-dot" style={{ background: colors[i] }} />
              <span className="an-soft">{d.label}</span>
              <span style={{ marginLeft: 'auto', fontWeight: 650 }}>{d.share}%</span>
            </span>
          ))}
        </div>
      </div>
    </>
  )
}

/** Retention by monthly cohort: the cells light up in a diagonal sweep. */
function Cohorts() {
  const cells = useRef<(HTMLSpanElement | null)[]>([])
  useRise(
    (p) =>
      cells.current.forEach((c) => {
        if (!c) return
        const k = Number(c.dataset.k)
        c.style.opacity = String(Math.max(0, Math.min(1, p * 2.2 - k * 0.12)))
      }),
    TIMING.draw + 0.2,
    0.08,
    'power1.out',
  )
  let n = 0
  return (
    <>
      <Head title="Retention by cohort" note="Share still active, by month after joining" />
      <div style={{ display: 'grid', gridTemplateColumns: '58px repeat(6, 1fr)', gap: 3, marginTop: 8, fontSize: 10 }}>
        <span />
        {[0, 1, 2, 3, 4, 5].map((m) => (
          <span key={m} className="an-muted" style={{ textAlign: 'center', fontWeight: 600, lineHeight: '13px' }}>
            M{m}
          </span>
        ))}
        {COHORTS.map((c, r) => (
          <Fragment key={r}>
            <span className="an-soft" style={{ lineHeight: '14px' }}>
              {c.label}
            </span>
            {[0, 1, 2, 3, 4, 5].map((m) => {
              const v = c.cells[m]
              const i = n++
              return (
                <span
                  key={`c${r}-${m}`}
                  ref={(el) => {
                    cells.current[i] = el
                  }}
                  data-k={r + m}
                  className={v == null ? undefined : 'neu an-heat'}
                  style={{
                    ['--neu-surface' as string]: v == null ? undefined : `color-mix(in oklab, var(--an-accent) ${Math.round(6 + v * 0.8)}%, var(--an-page))`,
                    opacity: 0,
                  }}
                >
                  {v != null ? v : ''}
                </span>
              )
            })}
          </Fragment>
        ))}
      </div>
    </>
  )
}

export function userCards() {
  return [
    <Tile key="mau" icon={<IconUsers size={16} />} label="Active users" value={KPI.users.value} format={fmt.int} delta={KPI.users.delta} spark={SPARK.users} note="monthly active" />,
    <Tile key="dau" icon={<IconSpark size={16} />} label="Daily active" value={KPI.dau.value} format={fmt.int} delta={KPI.dau.delta} spark={SPARK.dau} color="var(--an-accent2)" note={`${((KPI.dau.value / KPI.users.value) * 100).toFixed(1)}% of monthly`} />,
    <Tile key="new" icon={<IconCalendar size={16} />} label="New sign-ups" value={KPI.signups.value} format={fmt.int} delta={KPI.signups.delta} spark={SPARK.signups} color="var(--an-accent3)" note="last 30 days" />,
    <Tile key="ret" icon={<IconUsers size={16} />} label="Retention (D30)" value={KPI.retention.value} format={(v) => `${v.toFixed(1)}%`} delta={KPI.retention.delta} deltaSuffix=" pt" spark={SPARK.retention} color="var(--an-up)" note="still active after 30 days" />,
    <World key="map" />,
    <Countries key="countries" />,
    <Signups key="signups" />,
    <Devices key="devices" />,
    <Cohorts key="cohorts" />,
  ]
}
