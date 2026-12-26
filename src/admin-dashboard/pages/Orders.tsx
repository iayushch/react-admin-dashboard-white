import { useRef } from 'react'
import { Head, fmt } from '../kit'
import { Columns } from '../charts'
import { DayClock, Flow, Rings } from '../figures'
import { RouteMap } from '../maps'
import { DELIVERY_DAYS, HOURS, HUBS, KPI, LANES, ON_TIME, ORDERS, ORDER_VALUE, PAYMENTS, PRODUCTS, PROMISE_DAYS, SPARK, STATUS_FLOW, UNITS } from '../data'
import { IconCalendar, IconFinance, IconOrders, IconProducts } from '../icons'
import { Tile } from './Tiles'

const DELIVERED_TODAY = 148

/** The counter goes up by one with every parcel that lands on the map. */
function Shipping() {
  const count = useRef<HTMLElement>(null)
  return (
    <>
      <Head
        title="Live shipments"
        note="Parcels on the busiest lanes, from three warehouses"
        right={
          <span className="neu an-pill" data-ink="up">
            <span className="an-lamp" />
            <span ref={count}>{DELIVERED_TODAY}</span> delivered today
          </span>
        }
      />
      <div style={{ marginTop: 13 }}>
        <RouteMap hubs={HUBS} lanes={LANES} width={760} height={238} onLand={(n) => count.current && (count.current.textContent = String(DELIVERED_TODAY + n))} />
      </div>
    </>
  )
}

function Hours() {
  return (
    <>
      <Head title="When people order" note="Average day, by hour" />
      <div style={{ display: 'grid', placeItems: 'center', margin: '0 0 -6px', flex: 1 }}>
        <DayClock hours={HOURS} size={246} perDay={ORDERS / 30} />
      </div>
    </>
  )
}

function Journey() {
  const products = PRODUCTS.map((p, i) => ({ label: p.name.replace('Starloom ', ''), value: p.sold, color: ['var(--an-accent)', 'var(--an-accent2)', 'var(--an-accent3)', 'var(--an-accent4)'][i] }))
  const hubs = HUBS.map((h) => ({ label: h.name, value: h.units, color: h.color }))
  return (
    <>
      <Head title="Product to doorstep" note="Every unit of the last 30 days" right={<span className="an-title">{fmt.int(UNITS)} units</span>} />
      <div style={{ marginTop: 'auto' }}>
        <Flow columns={[products, hubs, STATUS_FLOW]} width={484} height={146} />
      </div>
    </>
  )
}

function Delivery() {
  const colors = DELIVERY_DAYS.map((_, i) => (i < 3 ? 'var(--an-up)' : i < PROMISE_DAYS ? 'var(--an-accent4)' : 'var(--an-down)'))
  return (
    <>
      <Head title="Delivery time" note={`Days on the way · ${PROMISE_DAYS} promised`} right={<span className="an-title">{ON_TIME}% on time</span>} />
      <div style={{ marginTop: 'auto' }}>
        <Columns width={276} height={148} data={DELIVERY_DAYS.map((v) => [v])} colors={[]} each={colors} labels={DELIVERY_DAYS.map((_, i) => (i ? `${i + 1}` : '1 day'))} format={(v) => `${Math.round(v)}%`} />
      </div>
    </>
  )
}

function Payments() {
  return (
    <>
      <Head title="Payment methods" note="Share of orders" />
      <div className="an-row" style={{ gap: 16, marginTop: 'auto' }}>
        <Rings size={148} parts={PAYMENTS} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {PAYMENTS.map((p) => (
            <span key={p.label} className="an-row" style={{ gap: 6, fontSize: 12 }}>
              <span className="an-dot" style={{ background: p.color }} />
              <span className="an-soft" style={{ whiteSpace: 'nowrap' }}>
                {p.label}
              </span>
              <span style={{ marginLeft: 'auto', fontWeight: 650 }}>{p.share}%</span>
            </span>
          ))}
        </div>
      </div>
    </>
  )
}

export function orderCards() {
  return [
    <Tile key="ord" icon={<IconOrders size={16} />} label="Orders" value={ORDERS} format={fmt.int} delta={KPI.orders.delta} spark={SPARK.orders} />,
    <Tile key="aov" icon={<IconFinance size={16} />} label="Order value" value={ORDER_VALUE} format={(v) => `$${v.toFixed(2)}`} delta={3.6} spark={[262, 266, 264, 271, 270, 276, 279, 278, 284, ORDER_VALUE]} color="var(--an-accent3)" />,
    <Tile key="time" icon={<IconCalendar size={16} />} label="On time" value={ON_TIME} format={(v) => `${v.toFixed(1)}%`} delta={1.4} deltaSuffix=" pt" spark={[91, 92.4, 92, 93.1, 93.8, 93.2, 94.4, 94.9, 94.6, ON_TIME]} color="var(--an-up)" note={`within ${PROMISE_DAYS} days`} />,
    <Tile key="move" icon={<IconProducts size={16} />} label="In transit" value={STATUS_FLOW[1].value} format={fmt.int} delta={6.8} spark={[410, 432, 428, 466, 480, 512, 534, 558, 573, STATUS_FLOW[1].value]} color="var(--an-accent2)" note="units right now" />,
    <Shipping key="map" />,
    <Hours key="hours" />,
    <Journey key="flow" />,
    <Delivery key="delivery" />,
    <Payments key="pay" />,
  ]
}
