import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Head, Seg, Spark, fmt, useArrival } from '../kit'
import { Count, MoodBars, PunchCard, TopicCloud } from '../signals'
import { AI_SOLVED, CONVERSATIONS, FIRST_REPLY, INCOMING, MOOD, MOOD_NOW, MSG_CHANNELS, THREADS, TOPICS, type Thread } from '../data'
import { IconBell, IconCalendar, IconMessages, IconSpark } from '../icons'
import { unread } from '../live'
import { TallTile } from './Tiles'

const ROW = 74

/**
 * The inbox is live: new messages drop in at the top while the page is open, and the unread count on the tile and in
 * the sidebar follows. Opening a conversation marks it read.
 */
function Inbox() {
  const { pace, delay } = useArrival()
  const [threads, setThreads] = useState<Thread[]>(THREADS)
  const [open, setOpen] = useState<number | null>(null)
  const [show, setShow] = useState<'all' | 'unread'>('all')
  const rows = useRef(new Map<number, HTMLButtonElement>())
  const fresh = useRef<number | null>(null)

  useLayoutEffect(() => {
    unread.reset()
    const calls = INCOMING.map(({ after, ...t }) =>
      gsap.delayedCall((delay + after) * pace, () => {
        fresh.current = t.id
        setThreads((l) => [t, ...l])
        unread.set((n) => n + 1)
      }),
    )
    return () => {
      calls.forEach((c) => c.kill())
      unread.reset()
    }
  }, [pace, delay])

  // the newest row opens a place for itself and the others move down
  useLayoutEffect(() => {
    const el = fresh.current == null ? null : rows.current.get(fresh.current)
    fresh.current = null
    if (el) gsap.fromTo(el, { height: 0, opacity: 0, paddingTop: 0 }, { height: ROW, opacity: 1, paddingTop: 11, duration: 0.55 * pace, ease: 'expo.out', clearProps: 'height,paddingTop,opacity' })
  }, [threads, pace])

  const read = (id: number) => {
    setOpen(id)
    if (!threads.find((t) => t.id === id)?.unread) return
    unread.set((n) => n - 1)
    setThreads((l) => l.map((t) => (t.id === id ? { ...t, unread: false } : t)))
  }
  const list = show === 'all' ? threads : threads.filter((t) => t.unread || t.id === open)
  return (
    <>
      <Head
        title="Inbox"
        note="All channels in one place"
        right={
          <Seg
            name="inbox"
            value={show}
            onChange={setShow}
            options={[
              { id: 'all', label: 'All' },
              { id: 'unread', label: 'Unread' },
            ]}
          />
        }
      />
      <div className="an-inbox">
        {list.map((t) => {
          const ch = MSG_CHANNELS[t.channel]
          return (
            <button
              key={t.id}
              ref={(el) => {
                if (el) rows.current.set(t.id, el)
                else rows.current.delete(t.id)
              }}
              type="button"
              data-unread={t.unread ? '' : undefined}
              className={`an-thread${open === t.id ? ' neu-pressed neu-concave' : ''}`}
              onClick={() => read(t.id)}
            >
              <span className="neu an-photo" style={{ ['--c' as string]: ch.color }}>
                <img src={t.photo} alt="" />
                <i />
              </span>
              <span className="an-thread-body">
                <span className="an-row" style={{ justifyContent: 'space-between', gap: 8 }}>
                  <b>{t.who}</b>
                  <span className="an-note" style={{ marginTop: 0, whiteSpace: 'nowrap' }}>
                    {ch.short} · {t.ago}
                  </span>
                </span>
                <span className="an-thread-text">{t.text}</span>
              </span>
              <span className="an-unread" style={{ marginTop: 5 }} />
            </button>
          )
        })}
      </div>
    </>
  )
}

/** The same count as the sidebar and the inbox: it follows every message that arrives or is read. */
function Unread() {
  const n = unread.use()
  return (
    <>
      <div className="an-row" style={{ justifyContent: 'space-between' }}>
        <span className="neu neu-convex an-ico" style={{ ['--c' as string]: 'var(--an-accent3)' }}>
          <IconBell size={16} />
        </span>
        <span className="neu an-pill" data-ink="up">
          <span className="an-lamp" />
          Live
        </span>
      </div>
      <span className="an-label" style={{ marginTop: 12 }}>
        Unread
      </span>
      <span className="an-num" data-size="mid">
        <Count value={n} />
      </span>
      <span className="an-note" style={{ marginTop: 4 }}>
        waiting for a reply
      </span>
      <div style={{ marginTop: 'auto' }}>
        <Spark values={[19, 17, 18, 15, 16, 14, 15, 13, 14, 12]} w={130} h={40} color="var(--an-accent3)" />
      </div>
    </>
  )
}

function Channels() {
  const totals = MSG_CHANNELS[0].hours.map((_, h) => MSG_CHANNELS.reduce((s, c) => s + c.hours[h], 0))
  const peak = totals.indexOf(Math.max(...totals))
  return (
    <>
      <Head
        title="When each channel is busy"
        note="Messages an hour, on an average day"
        right={
          <span className="neu an-pill" data-ink="accent">
            Busiest at {peak % 12 || 12} {peak < 12 ? 'am' : 'pm'}
          </span>
        }
      />
      <div style={{ marginTop: 'auto' }}>
        <PunchCard rows={MSG_CHANNELS} width={710} height={158} />
      </div>
    </>
  )
}

function Mood() {
  const parts = [
    { label: 'Positive', share: MOOD_NOW.pos, color: 'var(--an-up)' },
    { label: 'Neutral', share: MOOD_NOW.neutral, color: 'var(--neu-text-muted)' },
    { label: 'Negative', share: MOOD_NOW.neg, color: 'var(--an-down)' },
  ]
  return (
    <>
      <Head title="Mood of the inbox" note="How messages read, last 14 days" right={<span className="an-title">{MOOD_NOW.pos}% positive</span>} />
      <div className="an-row" style={{ gap: 14, marginTop: 10 }}>
        {parts.map((p) => (
          <span key={p.label} className="an-row an-soft" style={{ gap: 6, fontSize: 11.5 }}>
            <span className="an-dot" style={{ background: p.color }} />
            {p.label} {p.share}%
          </span>
        ))}
      </div>
      <div style={{ marginTop: 'auto' }}>
        <MoodBars days={MOOD} width={330} height={142} />
      </div>
    </>
  )
}

function Topics() {
  return (
    <>
      <Head title="What people write about" note="Conversations, last 30 days" right={<span className="an-title">{TOPICS.length} topics</span>} />
      <div style={{ marginTop: 'auto' }}>
        <TopicCloud items={TOPICS} width={330} height={166} />
      </div>
    </>
  )
}

const mmss = (v: number) => `${Math.floor(v / 60)}m ${String(Math.round(v % 60)).padStart(2, '0')}s`

export function messageCards() {
  return [
    <TallTile key="conv" icon={<IconMessages size={16} />} label="Conversations" value={CONVERSATIONS} format={fmt.int} delta={9.2} spark={[24.1, 25.3, 25, 26.8, 27.9, 27.6, 29.2, 30.1, 31, 31.9]} />,
    <TallTile key="reply" icon={<IconCalendar size={16} />} label="First reply" value={FIRST_REPLY} format={mmss} delta={-14.6} good="down" spark={[148, 141, 144, 132, 127, 129, 118, 112, 108, FIRST_REPLY]} color="var(--an-accent2)" />,
    <TallTile key="ai" icon={<IconSpark size={16} />} label="Solved by AI" value={AI_SOLVED} format={(v) => `${Math.round(v)}%`} delta={5.1} spark={[48, 51, 50, 54, 57, 56, 59, 61, 62, AI_SOLVED]} color="var(--an-accent5)" note="without a person" />,
    <Unread key="unread" />,
    <Inbox key="inbox" />,
    <Channels key="channels" />,
    <Mood key="mood" />,
    <Topics key="topics" />,
  ]
}
