import { useSyncExternalStore } from 'react'

/** A value several cards share (the unread count is on a tile, in the inbox and in the sidebar). */
export function createStore<T>(initial: T) {
  let value = initial
  const subs = new Set<() => void>()
  const get = () => value
  const set = (next: T | ((v: T) => T)) => {
    const v = typeof next === 'function' ? (next as (v: T) => T)(value) : next
    if (v === value) return
    value = v
    subs.forEach((f) => f())
  }
  const sub = (f: () => void) => {
    subs.add(f)
    return () => {
      subs.delete(f)
    }
  }
  return { get, set, reset: () => set(initial), use: () => useSyncExternalStore(sub, get) }
}
