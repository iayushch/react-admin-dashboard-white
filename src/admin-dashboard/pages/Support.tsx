import { useRef, useState } from 'react'
import { Bar, Head, TIMING, fmt, useRise } from '../kit'
import { Count } from '../signals'
import { DayTrack, FaceDial, SunMap, clock, deskOpen } from '../scenes'
import { AGENTS, CSAT_LABELS, CSAT_RATINGS, CSAT_WEEKS, DESKS, FIRST_FIX, FIRST_RESPONSE, NOW_UTC, OPEN_TICKETS, QUEUE, RESOLUTION_HOURS, TICKET_CITIES } from '../data'
import { IconCalendar, IconSpark, IconSupport, IconUsers, Star } from '../icons'
import { TallTile } from './Tiles'

/**
 * The map opens at dawn and runs to the present hour, so the night crosses the world once and the desks hand the queue
 * on. After that the hour is yours: drag the knob and every ticket is wired to whoever is awake.
 */
function Sun() {
  const [hour, setHour] = useState(NOW_UTC)
  const mine = useRef(false)
  useRise((p) => !mine.current && setHour(Math.round((NOW_UTC - 9 * (1 - p)) * 4) / 4), TIMING.draw + 1, 0.05, 'power2.out')
  const awake = DESKS.filter((d) => deskOpen(d, hour)).length
  return (
    <>
      <Head
        title="The queue follows the sun"
        note="Every open ticket, wired to the nearest desk that is awake"
        right={
          <span className="an-row" style={{ gap: 8 }}>
            <span className="neu an-pill" data-ink="up">
              <span className="an-lamp" />
              {awake} of {DESKS.length} desks awake
            </span>
            <span className="neu an-pill" data-ink="accent" style={{ minWidth: 82, justifyContent: 'center' }}>
              {clock(hour)} UTC
            </span>
          </span>
        }
      />
      <div style={{ marginTop: 12 }}>
        <SunMap desks={DESKS} cities={TICKET_CITIES} hour={hour} width={732} height={242} />
      </div>
      <div style={{ marginTop: 'auto' }}>
        <DayTrack
          desks={DESKS}
          hour={hour}
          width={732}
          onHour={(h) => {
            mine.current = true
            setHour(h)
          }}
        />
      </div>
    </>
  )
}

/** A rod that stands up in its tube as the card arrives. */
function Tall({ share, color, extra }: { share: number; color: string; extra: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  useRise((p) => ref.current && (ref.current.style.height = `${Math.max(8, share * p * 100)}%`), TIMING.draw, extra)
  return <span ref={ref} className="an-rod" style={{ ['--c' as string]: color, height: '8%' }} />
}

const tone = (score: number) => (score >= 88 ? 'var(--an-up)' : score >= 82 ? 'var(--an-accent4)' : 'var(--an-down)')

/** Point at a week and the face shows how that week felt. */
function Happy() {
  const [week, setWeek] = useState<number | null>(null)
  const at = week ?? CSAT_WEEKS.length - 1
  const score = CSAT_WEEKS[at]
  return (
    <>
      <Head title="Satisfaction" note="Answers rated good, by week" />
      <div className="an-row" style={{ gap: 18, marginTop: 12 }}>
        <FaceDial score={score} size={124} color={tone(score)} />
        <div>
          <div className="an-big">
            <Count value={score} format={(v) => `${Math.round(v)}%`} />
          </div>
          <div style={{ fontSize: 12.5, fontWeight: 600, marginTop: 7 }}>{week == null ? 'This week' : `Week of ${CSAT_LABELS[at]}`}</div>
          <div className="an-note">{fmt.int(CSAT_RATINGS)} ratings</div>
        </div>
      </div>
      <div className="an-row" style={{ gap: 7, height: 58, marginTop: 'auto', alignItems: 'stretch' }}>
        {CSAT_WEEKS.map((s, i) => (
          <span key={i} className="neu-pressed neu-concave an-tube" style={{ opacity: i === at ? 1 : 0.72, transition: 'opacity .2s' }} onPointerOver={() => setWeek(i)} onPointerOut={() => setWeek(null)}>
            <Tall share={(s - 60) / 40} color={tone(s)} extra={0.1 + i * 0.04} />
          </span>
        ))}
      </div>
      <div className="an-row an-note" style={{ justifyContent: 'space-between', marginTop: 5 }}>
        <span>{CSAT_LABELS[0]}</span>
        <span>{CSAT_LABELS[CSAT_LABELS.length - 1]}</span>
      </div>
    </>
  )
}

const span = (hours: number) => {
  const m = Math.round(Math.abs(hours) * 60)
  return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`
}
/** The bar's whole length is 125 % of the time allowed, so a late ticket runs on past the mark. */
const FULL = 1.25

function Queue() {
  const late = QUEUE.filter((q) => q.age > q.allowed).length
  const close = QUEUE.filter((q) => q.age <= q.allowed && q.age / q.allowed >= 0.75).length
  return (
    <>
      <Head
        title="Against the clock"
        note="Oldest open tickets · the mark is each one's time limit"
        right={
          <span className="neu an-pill" data-ink="down">
            {late} late · {close} close
          </span>
        }
      />
      <div style={{ marginTop: 'auto' }}>
        {QUEUE.map((q, i) => {
          const share = q.age / q.allowed
          const color = share > 1 ? 'var(--an-down)' : share >= 0.75 ? 'var(--an-accent4)' : 'var(--an-up)'
          return (
            <div key={q.id} className="an-row" style={{ height: 32, gap: 10 }}>
              <span className="an-soft" style={{ width: 40, flexShrink: 0, fontSize: 11.5 }}>
                {q.id}
              </span>
              <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12.5, fontWeight: 550 }}>{q.title}</span>
              <span style={{ position: 'relative', width: 122, flexShrink: 0 }}>
                <Bar share={Math.min(FULL, share) / FULL} color={color} extra={0.08 + i * 0.04} />
                <i className="an-sla" style={{ left: `${100 / FULL}%` }} />
              </span>
              <span style={{ width: 82, flexShrink: 0, textAlign: 'right', whiteSpace: 'nowrap', fontSize: 12, fontWeight: 650, color: share > 1 ? 'var(--an-down)' : undefined }}>
                {span(q.allowed - q.age)} {share > 1 ? 'late' : 'left'}
              </span>
            </div>
          )
        })}
      </div>
    </>
  )
}

function Team() {
  const top = AGENTS[0].solved
  return (
    <>
      <Head title="Team this week" note="Tickets solved, first reply and rating" right={<span className="an-link">View all</span>} />
      <div style={{ marginTop: 'auto' }}>
        {AGENTS.map((a, i) => (
          <div key={a.name} className={`an-row${i < AGENTS.length - 1 ? ' neu-line-b' : ''}`} style={{ height: 44, gap: 10 }}>
            <img className="neu an-face" src={a.photo} alt="" style={{ width: 30, height: 30 }} />
            <div style={{ width: 96, flexShrink: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 12.5, lineHeight: '15px' }}>{a.name}</div>
              <div className="an-note" style={{ marginTop: 0, lineHeight: '14px', fontSize: 11 }}>
                replies in {a.reply.toFixed(1)} min
              </div>
            </div>
            <span style={{ flex: 1 }}>
              <Bar share={a.solved / top} color={['var(--an-accent)', 'var(--an-accent2)', 'var(--an-accent5)', 'var(--an-accent3)', 'var(--an-accent4)'][i]} extra={0.08 + i * 0.05} />
            </span>
            <span style={{ width: 28, flexShrink: 0, fontWeight: 650, textAlign: 'right' }}>{a.solved}</span>
            <span className="an-row" style={{ gap: 3, width: 40, flexShrink: 0, justifyContent: 'flex-end', fontSize: 12, fontWeight: 600 }}>
              <span className="an-stars">
                <Star size={12} />
              </span>
              {a.rating.toFixed(1)}
            </span>
          </div>
        ))}
      </div>
    </>
  )
}

const mmss = (v: number) => `${Math.floor(v / 60)}m ${String(Math.round(v % 60)).padStart(2, '0')}s`

export function supportCards() {
  return [
    <TallTile key="open" icon={<IconSupport size={16} />} label="Open tickets" value={OPEN_TICKETS} format={fmt.int} delta={-11.8} good="down" spark={[204, 196, 188, 191, 176, 171, 164, 158, 153, OPEN_TICKETS]} />,
    <TallTile key="first" icon={<IconCalendar size={16} />} label="First response" value={FIRST_RESPONSE} format={mmss} delta={-8.2} good="down" spark={[318, 304, 310, 291, 286, 279, 270, 266, 259, FIRST_RESPONSE]} color="var(--an-accent2)" />,
    <TallTile key="solve" icon={<IconSpark size={16} />} label="Time to solve" value={RESOLUTION_HOURS} format={(v) => `${v.toFixed(1)}h`} delta={-6.1} good="down" spark={[7.2, 6.9, 7, 6.6, 6.4, 6.1, 6, 5.8, 5.6, RESOLUTION_HOURS]} color="var(--an-accent5)" />,
    <TallTile key="fix" icon={<IconUsers size={16} />} label="Solved first time" value={FIRST_FIX} format={(v) => `${Math.round(v)}%`} delta={3.2} spark={[69, 70, 72, 71, 73, 74, 76, 75, 77, FIRST_FIX]} color="var(--an-up)" note="in one reply" />,
    <Sun key="sun" />,
    <Happy key="happy" />,
    <Queue key="queue" />,
    <Team key="team" />,
  ]
}
