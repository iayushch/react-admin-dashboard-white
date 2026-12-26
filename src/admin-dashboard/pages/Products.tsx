import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Bar, Head, Num, Spark, fmt } from '../kit'
import { Columns } from '../charts'
import { PRODUCTS, SIX_MONTHS, UNITS, type Product } from '../data'
import { Star } from '../icons'

const COLORS = ['var(--an-accent)', 'var(--an-accent2)', 'var(--an-accent3)', 'var(--an-accent4)']

function Stars({ rating }: { rating: number }) {
  return (
    <span className="an-stars">
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} size={12} fill={Math.max(0, Math.min(1, rating - i))} />
      ))}
    </span>
  )
}

/** One product: photo banner, price, rating, stock and what it sold. Pointing at it brings the photo closer. */
function ProductCard({ p, index }: { p: Product; index: number }) {
  const img = useRef<HTMLImageElement>(null)
  const more = useRef<HTMLDivElement>(null)
  const [hot, setHot] = useState(false)
  useLayoutEffect(() => {
    const t = gsap.to(img.current, { scale: hot ? 1.08 : 1, duration: 0.6, ease: 'expo.out' })
    const m = gsap.to(more.current, { opacity: hot ? 1 : 0, y: hot ? 0 : 6, duration: 0.3, ease: 'power2.out' })
    return () => {
      t.kill()
      m.kill()
    }
  }, [hot])
  const low = p.stock < p.reorder * 1.2
  return (
    <div className="an-product" onPointerEnter={() => setHot(true)} onPointerLeave={() => setHot(false)} style={{ display: 'flex', flexDirection: 'column', height: 'calc(100% + 14px)', margin: '-8px -10px' }}>
      <div className="an-shot">
        <img ref={img} src={p.image} alt={p.name} draggable={false} />
        <div className="neu-pressed an-shot-well" />
        {p.badge && <span className="neu an-pill">{p.badge}</span>}
        <div ref={more} className="neu an-pill" style={{ left: 'auto', right: 10, top: 'auto', bottom: 10, position: 'absolute', opacity: 0 }}>
          {fmt.money(p.sold * p.price)} this month
        </div>
      </div>
      <div className="an-product-body">
        <div className="an-row" style={{ justifyContent: 'space-between' }}>
          <span className="an-note" style={{ marginTop: 0, textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600, fontSize: 10.5 }}>
            {p.kind}
          </span>
          <span className="an-title" style={{ fontSize: 16 }}>
            ${p.price}
          </span>
        </div>
        <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.02em', marginTop: 3 }}>{p.name}</div>
        <div className="an-row" style={{ gap: 6, marginTop: 5 }}>
          <Stars rating={p.rating} />
          <span style={{ fontWeight: 600, fontSize: 12 }}>{p.rating}</span>
          <span className="an-muted" style={{ fontSize: 12 }}>
            ({fmt.int(p.reviews)})
          </span>
        </div>
        <div className="an-row" style={{ justifyContent: 'space-between', marginTop: 10, marginBottom: 5, fontSize: 11.5 }}>
          <span className="an-soft">{fmt.int(p.stock)} in stock</span>
          {low ? <span style={{ color: 'var(--an-down)', fontWeight: 600 }}>Low stock</span> : <span className="an-muted">{Math.round((p.stock / p.sold) * 30)} days</span>}
        </div>
        <Bar share={Math.min(1, p.stock / 5000)} color={low ? 'var(--an-down)' : COLORS[index]} extra={0.1} />
        <div style={{ height: 6 }} />
        <div className="an-row" style={{ marginTop: 'auto', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <div className="an-note" style={{ marginTop: 0 }}>
              Sold, 30 days
            </div>
            <Num value={p.sold} format={fmt.int} size="mid" extra={index * 0.03} />
          </div>
          <Spark values={p.monthly} w={90} h={32} color={COLORS[index]} />
        </div>
      </div>
    </div>
  )
}

function Units() {
  return (
    <>
      <Head title="Units sold by product" note="Last 6 months" right={<span className="an-title">{fmt.int(UNITS)} this month</span>} />
      <div className="an-row" style={{ gap: 14, marginTop: 10 }}>
        {PRODUCTS.map((p, i) => (
          <span key={p.id} className="an-row" style={{ gap: 6, fontSize: 11.5 }}>
            <span className="an-dot" style={{ background: COLORS[i] }} />
            <span className="an-soft">{p.name.replace('Starloom ', '')}</span>
          </span>
        ))}
      </div>
      <div style={{ marginTop: 'auto' }}>
        <Columns width={504} height={222} data={SIX_MONTHS.map((_, m) => PRODUCTS.map((p) => p.monthly[m]))} colors={COLORS} labels={SIX_MONTHS} format={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}K` : `${Math.round(v)}`)} />
      </div>
    </>
  )
}

function Inventory() {
  const max = 5000
  return (
    <>
      <Head title="Inventory" note="Stock against reorder point" />
      <div style={{ marginTop: 6 }}>
        {PRODUCTS.map((p, i) => {
          const low = p.stock < p.reorder * 1.2
          return (
            <div key={p.id} className={i < PRODUCTS.length - 1 ? 'neu-line-b' : undefined} style={{ padding: '6px 0 8px' }}>
              <div className="an-row" style={{ marginBottom: 6 }}>
                <img className="neu an-thumb" src={p.image} alt="" style={{ width: 30, height: 30 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{p.name}</div>
                  <div className="an-note" style={{ marginTop: 0 }}>
                    {fmt.int(p.stock)} units · reorder at {fmt.int(p.reorder)}
                  </div>
                </div>
                {low ? (
                  <span className="neu an-pill" data-ink="down">
                    Reorder
                  </span>
                ) : (
                  <span className="neu an-pill" data-ink="up">
                    Healthy
                  </span>
                )}
              </div>
              <div style={{ position: 'relative' }}>
                <Bar share={p.stock / max} color={low ? 'var(--an-down)' : COLORS[i]} extra={0.06 + i * 0.04} />
                <span style={{ position: 'absolute', top: -3, left: `${(p.reorder / max) * 100}%`, width: 3, height: 15, borderRadius: 2, background: 'var(--neu-text)', boxShadow: 'var(--an-sx) var(--an-sy) 2px var(--an-cast)' }} />
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}

function Ratings() {
  const reviews = PRODUCTS.reduce((s, p) => s + p.reviews, 0)
  const avg = PRODUCTS.reduce((s, p) => s + p.rating * p.reviews, 0) / reviews
  return (
    <>
      <Head title="Ratings & returns" note="All products" />
      <div className="an-row" style={{ gap: 12, marginTop: 14 }}>
        <Num value={avg} format={(v) => v.toFixed(2)} size="big" />
        <div>
          <Stars rating={avg} />
          <div className="an-note" style={{ marginTop: 2 }}>
            {fmt.int(reviews)} reviews
          </div>
        </div>
      </div>
      <div className="an-note" style={{ marginTop: 18, marginBottom: 8 }}>
        Return rate
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
        {PRODUCTS.map((p, i) => (
          <div key={p.id}>
            <div className="an-row" style={{ justifyContent: 'space-between', marginBottom: 5, fontSize: 12 }}>
              <span className="an-soft">{p.name.replace('Starloom ', '')}</span>
              <span style={{ fontWeight: 650, color: p.returns > 4 ? 'var(--an-down)' : undefined }}>{p.returns.toFixed(1)}%</span>
            </div>
            <Bar share={p.returns / 6} color={p.returns > 4 ? 'var(--an-down)' : COLORS[i]} extra={0.08 + i * 0.04} />
          </div>
        ))}
      </div>
    </>
  )
}

export function productCards() {
  return [...PRODUCTS.map((p, i) => <ProductCard key={p.id} p={p} index={i} />), <Units key="units" />, <Inventory key="inventory" />, <Ratings key="ratings" />]
}
