import { Head, Num, fmt } from '../kit'
import { Forecast, Gauge, Mix, Radar, RampKey, YearGrid } from '../figures'
import { LAST_YEAR, MIX, MONTHS, NET, OUTLOOK, OUTLOOK_MONTHS, REV, REVENUE, EXPENSE, SCORES, SPARK, YEAR_CLOSE, YEAR_DAYS, YEAR_GOAL, YEAR_TO_DATE } from '../data'
import { IconFinance, IconReports, IconSpark, IconUsers } from '../icons'
import { Tile } from './Tiles'

const m = (k: number) => (k >= 1000 ? `$${(k / 1000).toFixed(1)}M` : `$${Math.round(k)}K`)

function Outlook() {
  const end = OUTLOOK[OUTLOOK.length - 1]
  return (
    <>
      <Head
        title="Revenue forecast"
        note="Last 12 months and the next six"
        right={
          <span className="an-row" style={{ gap: 12, fontSize: 11.5 }}>
            <span className="an-row an-soft" style={{ gap: 6 }}>
              <span className="an-dot" style={{ background: 'var(--an-accent)' }} />
              Actual
            </span>
            <span className="an-row an-soft" style={{ gap: 6 }}>
              <span className="an-dot" style={{ background: 'var(--an-accent3)' }} />
              Expected
            </span>
            <span className="neu an-pill" data-ink="up">
              {m(end)} by May
            </span>
          </span>
        }
      />
      <div style={{ marginTop: 'auto' }}>
        <Forecast width={524} height={236} past={REVENUE.slice(-12)} next={OUTLOOK} months={[...MONTHS.slice(-12), ...OUTLOOK_MONTHS]} money={m} />
      </div>
    </>
  )
}

function Goal() {
  const share = YEAR_TO_DATE / YEAR_GOAL
  return (
    <>
      <Head
        title="Year goal"
        note={`${m(YEAR_GOAL)} in 2026`}
        right={
          <span className="neu an-pill" data-ink="up">
            On track
          </span>
        }
      />
      <div style={{ display: 'grid', placeItems: 'center', marginTop: 6 }}>
        <Gauge share={share} size={186}>
          <div>
            <Num value={share * 100} format={(v) => `${Math.round(v)}%`} size="big" />
            <div className="an-note" style={{ marginTop: 5 }}>
              {fmt.money(YEAR_TO_DATE * 1000)}
            </div>
          </div>
        </Gauge>
      </div>
      <div className="an-row" style={{ gap: 8, marginTop: 'auto' }}>
        {[
          { label: 'Year will close at', v: fmt.money(YEAR_CLOSE * 1000) },
          { label: 'Still to earn', v: fmt.money((YEAR_GOAL - YEAR_TO_DATE) * 1000) },
        ].map((r) => (
          <div key={r.label} className="neu-pressed an-cell" style={{ flex: 1, padding: '5px 10px' }}>
            <div className="an-note" style={{ marginTop: 0, whiteSpace: 'nowrap' }}>
              {r.label}
            </div>
            <span className="an-title">{r.v}</span>
          </div>
        ))}
      </div>
    </>
  )
}

function Scorecard() {
  return (
    <>
      <Head title="Team scorecard" note="Out of 100" />
      <div style={{ margin: 'auto -8px' }}>
        <Radar rows={SCORES} width={266} height={210} />
      </div>
      <div className="an-row an-soft" style={{ gap: 16, justifyContent: 'center', fontSize: 11.5 }}>
        <span className="an-row" style={{ gap: 6 }}>
          <span className="an-dot" style={{ background: 'var(--an-accent5)' }} />
          This quarter
        </span>
        <span className="an-row" style={{ gap: 6 }}>
          <span className="an-dot" style={{ background: 'var(--an-accent4)' }} />
          Last quarter
        </span>
      </div>
    </>
  )
}

function Year() {
  const total = YEAR_DAYS.reduce((s, d) => s + d.orders, 0)
  const best = YEAR_DAYS.reduce((a, b) => (b.orders > a.orders ? b : a))
  return (
    <>
      <Head title="A year of orders" note="Every day of the last 52 weeks" right={<RampKey />} />
      <div style={{ marginTop: 11 }}>
        <YearGrid days={YEAR_DAYS} width={664} />
      </div>
      <div className="an-row" style={{ gap: 30, marginTop: 'auto' }}>
        {[
          ['Orders in a year', fmt.int(total)],
          ['Best day', `${best.label} · ${fmt.int(best.orders)}`],
          ['Average day', fmt.int(total / YEAR_DAYS.length)],
          ['Last 30 days', fmt.int(YEAR_DAYS.slice(-30).reduce((s, d) => s + d.orders, 0) / 30) + ' a day'],
        ].map(([label, v]) => (
          <span key={label} className="an-row" style={{ gap: 7 }}>
            <span className="an-note" style={{ marginTop: 0 }}>
              {label}
            </span>
            <b style={{ fontWeight: 650 }}>{v}</b>
          </span>
        ))}
      </div>
    </>
  )
}

function RevenueMix() {
  return (
    <>
      <Head title="What revenue is made of" note="November · devices and plans" right={<span className="an-title">{fmt.money(REV * 1000)}</span>} />
      <div style={{ marginTop: 'auto' }}>
        <Mix devices={MIX.devices} plans={MIX.plans} width={410} height={154} money={(v) => `$${Math.round(v)}K`} />
      </div>
    </>
  )
}

export function reportCards() {
  const margin = (i: number) => ((REVENUE[i] - EXPENSE[i]) / REVENUE[i]) * 100
  const n = REVENUE.length - 1
  return [
    <Tile key="ytd" icon={<IconFinance size={16} />} label="This year" value={YEAR_TO_DATE * 1000} format={(v) => fmt.money(v)} delta={(REV / LAST_YEAR - 1) * 100} spark={SPARK.revenue} note="November vs last year" />,
    <Tile key="margin" icon={<IconSpark size={16} />} label="Net margin" value={(NET / REV) * 100} format={(v) => `${v.toFixed(1)}%`} delta={margin(n) - margin(n - 1)} deltaSuffix=" pt" spark={REVENUE.map((_, i) => margin(i)).slice(-8)} color="var(--an-up)" />,
    <Tile key="churn" icon={<IconUsers size={16} />} label="Churn" value={2.1} format={(v) => `${v.toFixed(1)}%`} delta={-0.4} good="down" deltaSuffix=" pt" spark={[3.6, 3.5, 3.3, 3.4, 3.1, 2.9, 2.8, 2.6, 2.5, 2.1]} color="var(--an-accent3)" note="customers lost a month" />,
    <Tile key="nps" icon={<IconReports size={16} />} label="Promoter score" value={62} format={(v) => `${Math.round(v)}`} delta={5} deltaSuffix=" pt" spark={[44, 46, 45, 49, 51, 50, 54, 56, 57, 62]} color="var(--an-accent5)" note="would recommend us" />,
    <Outlook key="forecast" />,
    <Goal key="goal" />,
    <Scorecard key="score" />,
    <Year key="year" />,
    <RevenueMix key="mix" />,
  ]
}
