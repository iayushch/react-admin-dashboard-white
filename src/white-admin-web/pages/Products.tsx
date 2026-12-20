import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Bar, Head, Num, Spark, fmt } from '../kit'
import { Columns } from '../charts'
import { PRODUCTS, SIX_MONTHS, UNITS, type Product } from '../data'
import { Star } from '../icons'

const COLORS = ['var(--wa-accent)', 'var(--wa-accent2)', 'var(--wa-accent3)', 'var(--wa-accent4)']

function Stars({ rating }: { rating: number }) {
  return (
    <span className="wa-stars">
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
    <div className="wa-product" onPointerEnter={() => setHot(true)} onPointerLeave={() => setHot(false)} style={{ display: 'flex', flexDirection: 'column', height: '100%', margin: '-8px -10px' }}>
      <div className="wa-shot">
        <img ref={img} src={p.image} alt={p.name} draggable={false} />
        {p.badge && <span className="wa-pill">{p.badge}</span>}
        <div ref={more} className="wa-pill" style={{ left: 'auto', right: 10, top: 'auto', bottom: 10, position: 'absolute', opacity: 0 }}>
          {fmt.money(p.sold * p.price)} this month
        </div>
      </div>
      <div className="wa-product-body">
        <div className="wa-row" style={{ justifyContent: 'space-between' }}>
          <span className="wa-note" style={{ marginTop: 0, textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600, fontSize: 10.5 }}>
            {p.kind}
          </span>
          <span className="wa-title" style={{ fontSize: 16 }}>
            ${p.price}
          </span>
        </div>
        <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.02em', marginTop: 3 }}>{p.name}</div>
        <div className="wa-row" style={{ gap: 6, marginTop: 5 }}>
          <Stars rating={p.rating} />
          <span style={{ fontWeight: 600, fontSize: 12 }}>{p.rating}</span>
          <span className="wa-muted" style={{ fontSize: 12 }}>
            ({fmt.int(p.reviews)})
          </span>
        </div>
        <div className="wa-row" style={{ justifyContent: 'space-between', marginTop: 10, marginBottom: 5, fontSize: 11.5 }}>
          <span className="wa-soft">{fmt.int(p.stock)} in stock</span>
          {low ? <span style={{ color: 'var(--wa-down)', fontWeight: 600 }}>Low stock</span> : <span className="wa-muted">{Math.round((p.stock / p.sold) * 30)} days</span>}
        </div>
        <Bar share={Math.min(1, p.stock / 5000)} color={low ? 'var(--wa-down)' : COLORS[index]} height={5} extra={0.1} />
        <div style={{ height: 10 }} />
        <div className="wa-row" style={{ marginTop: 'auto', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <div className="wa-note" style={{ marginTop: 0 }}>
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
      <Head title="Units sold by product" note="Last 6 months" right={<span className="wa-title">{fmt.int(UNITS)} this month</span>} />
      <div className="wa-row" style={{ gap: 14, marginTop: 10 }}>
        {PRODUCTS.map((p, i) => (
          <span key={p.id} className="wa-row" style={{ gap: 6, fontSize: 11.5 }}>
            <span className="wa-dot" style={{ background: COLORS[i] }} />
            <span className="wa-soft">{p.name.replace('Starloom ', '')}</span>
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
      <div className="wa-rows" style={{ marginTop: 10 }}>
        {PRODUCTS.map((p, i) => {
          const low = p.stock < p.reorder * 1.2
          return (
            <div key={p.id} style={{ padding: '7px 0' }}>
              <div className="wa-row" style={{ marginBottom: 6 }}>
                <img className="wa-thumb" src={p.image} alt="" style={{ width: 30, height: 30 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{p.name}</div>
                  <div className="wa-note" style={{ marginTop: 0 }}>
                    {fmt.int(p.stock)} units · reorder at {fmt.int(p.reorder)}
                  </div>
                </div>
                {low ? (
                  <span className="wa-pill" style={{ color: 'var(--wa-down)', background: 'color-mix(in srgb, var(--wa-down) 14%, transparent)' }}>
                    Reorder
                  </span>
                ) : (
                  <span className="wa-pill" style={{ color: 'var(--wa-up)', background: 'color-mix(in srgb, var(--wa-up) 14%, transparent)' }}>
                    Healthy
                  </span>
                )}
              </div>
              <div style={{ position: 'relative' }}>
                <Bar share={p.stock / max} color={low ? 'var(--wa-down)' : COLORS[i]} height={6} extra={0.06 + i * 0.04} />
                <span style={{ position: 'absolute', top: -3, left: `${(p.reorder / max) * 100}%`, width: 2, height: 12, borderRadius: 1, background: 'var(--wa-ink)' }} />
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
      <div className="wa-row" style={{ gap: 12, marginTop: 14 }}>
        <Num value={avg} format={(v) => v.toFixed(2)} size="big" />
        <div>
          <Stars rating={avg} />
          <div className="wa-note" style={{ marginTop: 2 }}>
            {fmt.int(reviews)} reviews
          </div>
        </div>
      </div>
      <div className="wa-note" style={{ marginTop: 18, marginBottom: 8 }}>
        Return rate
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
        {PRODUCTS.map((p, i) => (
          <div key={p.id}>
            <div className="wa-row" style={{ justifyContent: 'space-between', marginBottom: 5, fontSize: 12 }}>
              <span className="wa-soft">{p.name.replace('Starloom ', '')}</span>
              <span style={{ fontWeight: 650, color: p.returns > 4 ? 'var(--wa-down)' : undefined }}>{p.returns.toFixed(1)}%</span>
            </div>
            <Bar share={p.returns / 6} color={p.returns > 4 ? 'var(--wa-down)' : COLORS[i]} height={5} extra={0.08 + i * 0.04} />
          </div>
        ))}
      </div>
    </>
  )
}

export function productCards() {
  return [...PRODUCTS.map((p, i) => <ProductCard key={p.id} p={p} index={i} />), <Units key="units" />, <Inventory key="inventory" />, <Ratings key="ratings" />]
}
