import type { ReactNode } from 'react'
import { Delta, Num, Spark } from '../kit'

interface TileProps {
  icon: ReactNode
  label: string
  value: number
  format: (v: number) => string
  delta: number
  good?: 'up' | 'down'
  spark: number[]
  color?: string
  note?: string
  deltaSuffix?: string
}

/** A wide figure tile (top row of Home, Users and Products). */
export function Tile({ icon, label, value, format, delta, good, spark, color = 'var(--an-accent)', note = 'vs last month', deltaSuffix }: TileProps) {
  return (
    <>
      <div className="an-row" style={{ justifyContent: 'space-between' }}>
        <div className="an-row" style={{ gap: 9 }}>
          <span className="neu neu-convex an-ico" style={{ ['--c' as string]: color }}>
            {icon}
          </span>
          <span className="an-label">{label}</span>
        </div>
        <Delta value={delta} good={good} suffix={deltaSuffix} />
      </div>
      <div className="an-row" style={{ marginTop: 'auto', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <Num value={value} format={format} size="big" />
          <div className="an-note" style={{ marginTop: 4 }}>
            {note}
          </div>
        </div>
        <Spark values={spark} w={96} h={38} color={color} />
      </div>
    </>
  )
}

/** A tall, narrow tile (the 2 × 2 block on Finance). */
export function TallTile({ icon, label, value, format, delta, good, spark, color = 'var(--an-accent)', note = 'vs last month' }: TileProps) {
  return (
    <>
      <div className="an-row" style={{ justifyContent: 'space-between' }}>
        <span className="neu neu-convex an-ico" style={{ ['--c' as string]: color }}>
          {icon}
        </span>
        <Delta value={delta} good={good} />
      </div>
      <span className="an-label" style={{ marginTop: 12 }}>
        {label}
      </span>
      <Num value={value} format={format} size="mid" />
      <span className="an-note" style={{ marginTop: 4 }}>
        {note}
      </span>
      <div style={{ marginTop: 'auto' }}>
        <Spark values={spark} w={130} h={40} color={color} />
      </div>
    </>
  )
}
