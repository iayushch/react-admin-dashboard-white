import { createStore } from './store'
import { APPS, DELIVERIES, UNREAD } from './data'

/** Unread conversations: shown on the Messages tile, in the inbox and on the sidebar. */
export const unread = createStore(UNREAD)

export interface Delivery {
  id: number
  app: number
  event: string
  code: number
  ms: number
}
/** The newest webhook deliveries, newest first. */
export const deliveries = createStore<Delivery[]>(DELIVERIES.map((d, i) => ({ ...d, id: -i })))
/** Which connected apps are switched on. */
export const appsOn = createStore<boolean[]>(APPS.map(() => true))
