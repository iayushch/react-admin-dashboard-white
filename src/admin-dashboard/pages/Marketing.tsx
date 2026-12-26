import { useState } from 'react'
import { Head, Num, fmt } from '../kit'
import { Bubbles, Funnel, Stream, WeekGrid } from '../figures'
import { Globe } from '../maps'
import { AD_RETURN, AD_SPEND, CAMPAIGNS, CHANNELS, CITIES, CONVERSION, COST_PER_SIGNUP, FUNNEL, LIVE, LIVE_TOTAL, POST_TIMES, VISITORS, WEEK_LABELS } from '../data'
import { IconFinance, IconMarketing, IconSpark, IconUsers } from '../icons'
import { TallTile } from './Tiles'

/** The globe turns from city to city; the key under it that is pressed in is the one facing you. Press one to go there. */
function LiveNow() {
  const [active, setActive] = useState(0)
  return (
    <>
      <Head
        title="On the site right now"
        note="Visitors around the world"
        right={
          <span className="neu an-pill" data-ink="up">
            <span className="an-lamp" />
            <Num value={LIVE_TOTAL} format={fmt.int} size="pill" /> live
          </span>
        }
      />
      <div style={{ display: 'grid', placeItems: 'center', margin: 'auto 0' }}>
        <Globe places={LIVE} active={active} size={246} heat={CITIES} onDone={() => setActive((i) => (i + 1) % LIVE.length)} />
      </div>
      <div className="an-row" style={{ gap: 9 }}>
        {LIVE.map((p, i) => (
          <button key={p.code} type="button" aria-pressed={i === active} className={`${i === active ? 'neu-pressed neu-concave' : 'neu neu-convex'} neu-active-sink an-live`} onClick={() => setActive(i)}>
            <span>{p.name}</span>
            <b>{p.now}</b>
          </button>
        ))}
      </div>
    </>
  )
}

function Path() {
  return (
    <>
      <Head title="From visit to customer" note="Last 30 days · widths compressed" right={<span className="an-title">{((FUNNEL[4].value / FUNNEL[0].value) * 100).toFixed(2)}% pay</span>} />
      <div style={{ marginTop: 'auto' }}>
        <Funnel steps={FUNNEL} width={342} height={304} />
      </div>
    </>
  )
}

function Traffic() {
  const week = CHANNELS.reduce((s, c) => s + c.weeks[c.weeks.length - 1], 0)
  return (
    <>
      <Head title="Where visitors come from" note="Per week, last 12 weeks" right={<span className="an-title">{week}K this week</span>} />
      <div className="an-row" style={{ gap: 13, marginTop: 9 }}>
        {CHANNELS.map((c) => (
          <span key={c.label} className="an-row an-soft" style={{ gap: 6, fontSize: 11.5 }}>
            <span className="an-dot" style={{ background: c.color }} />
            {c.label}
          </span>
        ))}
      </div>
      <div style={{ marginTop: 'auto' }}>
        <Stream layers={CHANNELS} labels={WEEK_LABELS} width={484} height={188} />
      </div>
    </>
  )
}

function Campaigns() {
  return (
    <>
      <Head title="Campaigns" note="Spend, return and revenue" right={<span className="an-title">${AD_SPEND}K</span>} />
      <div style={{ marginTop: 'auto' }}>
        <Bubbles items={CAMPAIGNS} width={264} height={212} />
      </div>
    </>
  )
}

function PostTimes() {
  return (
    <>
      <Head
        title="Best time to post"
        note="Engagement by day and hour"
        right={
          <span className="neu an-pill" data-ink="accent">
            Thu, 7 pm
          </span>
        }
      />
      <div style={{ marginTop: 'auto' }}>
        <WeekGrid rows={POST_TIMES} width={276} height={210} />
      </div>
    </>
  )
}

export function marketingCards() {
  return [
    <TallTile key="visit" icon={<IconUsers size={16} />} label="Visitors" value={VISITORS} format={fmt.k} delta={16.4} spark={CHANNELS[0].weeks.map((_, i) => CHANNELS.reduce((s, c) => s + c.weeks[i], 0))} />,
    <TallTile key="conv" icon={<IconSpark size={16} />} label="Conversion" value={CONVERSION} format={(v) => `${v.toFixed(2)}%`} delta={4.2} spark={[2.1, 2.16, 2.12, 2.24, 2.3, 2.28, 2.36, 2.41, 2.44, CONVERSION]} color="var(--an-up)" note="visitors who sign up" />,
    <TallTile key="roas" icon={<IconMarketing size={16} />} label="Return on ads" value={AD_RETURN} format={(v) => `${v.toFixed(1)}×`} delta={11.9} spark={[3.4, 3.5, 3.4, 3.8, 3.9, 4.1, 4.0, 4.3, 4.4, AD_RETURN]} color="var(--an-accent3)" note="per dollar spent" />,
    <TallTile key="cost" icon={<IconFinance size={16} />} label="Cost per sign-up" value={COST_PER_SIGNUP} format={(v) => `$${v.toFixed(2)}`} delta={-7.3} good="down" spark={[8.6, 8.4, 8.5, 8.1, 7.9, 7.7, 7.6, 7.3, 7.1, COST_PER_SIGNUP]} color="var(--an-accent4)" />,
    <LiveNow key="globe" />,
    <Path key="funnel" />,
    <Traffic key="traffic" />,
    <Campaigns key="campaigns" />,
    <PostTimes key="times" />,
  ]
}
