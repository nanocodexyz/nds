import { ago, sparkPath } from './Format.ts'

export { ago, plural, rate, sparkPath } from './Format.ts'

export type Item = { readonly deleted?: boolean | undefined; readonly text: string }

export type Value =
  | number
  | string
  | {
      readonly hidden?: boolean | undefined
      readonly href?: string | undefined
      readonly items?: readonly Item[] | undefined
      readonly ms?: number | undefined
      readonly text?: string | undefined
      readonly tone?: string | undefined
      readonly values?: readonly number[] | undefined
    }

export type Values = Readonly<Record<string, Value | undefined>>

const prototypes = new WeakMap<Element, Element>()

export function fill(root: Element, values: Values): void {
  for (const [slot, value] of Object.entries(values)) {
    if (value === undefined) continue
    const element = root.getAttribute('data-slot') === slot ? root : root.querySelector(`[data-slot="${slot}"]`)
    if (element === null) continue
    if (typeof value !== 'object') {
      element.textContent = String(value)
      continue
    }
    if (value.values !== undefined) spark(element, value.values)
    if (value.ms !== undefined) {
      element.setAttribute('data-ms', String(value.ms))
      element.setAttribute('datetime', new Date(value.ms).toISOString())
      element.textContent = ago(value.ms, Date.now())
    }
    if (value.items !== undefined) list(element, value.items)
    if (value.text !== undefined) element.textContent = value.text
    if (value.href !== undefined) element.setAttribute('href', value.href)
    if (value.tone !== undefined) element.setAttribute('data-tone', value.tone)
    if (value.hidden !== undefined) (element as HTMLElement).hidden = value.hidden
  }
}

function list(element: Element, items: readonly Item[]): void {
  let prototype = prototypes.get(element)
  if (prototype === undefined) {
    const first = element.firstElementChild
    if (first === null) throw new Error('a list slot needs one child to clone')
    prototype = first.cloneNode(true) as Element
    prototype.removeAttribute('data-deleted')
    prototypes.set(element, prototype)
  }
  const children = items.map((item) => {
    const child = prototype.cloneNode(true) as Element
    child.textContent = item.text
    if (item.deleted) child.setAttribute('data-deleted', '')
    return child
  })
  element.replaceChildren(...children)
}

export function stamp(template: HTMLTemplateElement, values: Values): HTMLElement {
  const first = template.content.firstElementChild
  if (first === null) throw new Error('an empty template')
  const element = first.cloneNode(true) as HTMLElement
  fill(element, values)
  return element
}

export function spark(element: Element, values: readonly number[]): void {
  const [area, line] = element.querySelectorAll('path')
  area?.setAttribute('d', sparkPath(values, 'area'))
  line?.setAttribute('d', sparkPath(values, 'line'))
}

export function flash(element: Element): void {
  element.setAttribute('data-fresh', '')
  requestAnimationFrame(() => requestAnimationFrame(() => element.removeAttribute('data-fresh')))
}

export type Feed<T> = {
  destroy(): void
  push(items: readonly T[], more: number): void
}

export function feed<T>(options: feed.Options<T>): Feed<T> {
  let queued: T[] = []
  let more = 0
  let frame = 0

  const draw = () => {
    frame = 0
    if (document.hidden) return
    const items = queued
    const dropped = more + Math.max(0, items.length - options.rowsMax)
    queued = []
    more = 0
    const rows: Node[] = []
    for (const item of items.slice(-options.rowsMax)) rows.unshift(options.render(item))
    if (dropped > 0 && options.more) rows.push(options.more(dropped))
    for (const row of rows) if (row instanceof Element) flash(row)
    options.list.prepend(...rows)
    while (options.list.children.length > options.rowsMax) options.list.lastElementChild?.remove()
  }

  const schedule = () => {
    if (frame === 0 && !document.hidden) frame = requestAnimationFrame(draw)
  }

  const visible = () => schedule()
  document.addEventListener('visibilitychange', visible)

  return {
    destroy() {
      if (frame !== 0) cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', visible)
    },
    push(items, count) {
      queued.push(...items)
      more += count
      if (queued.length > options.rowsMax) {
        more += queued.length - options.rowsMax
        queued = queued.slice(-options.rowsMax)
      }
      schedule()
    },
  }
}

export declare namespace feed {
  type Options<T> = {
    list: Element
    more?: ((count: number) => Node) | undefined
    render(item: T): Node
    rowsMax: number
  }
}

export type Series = {
  add(count: number, ms: number): void
  rate(ms: number, seconds: number): number
  values(ms: number): readonly number[]
}

export function series(seconds: number, seed: readonly number[] = []): Series {
  const buckets = new Float64Array(seconds)
  let head = Math.floor(Date.now() / 1000)
  seed.slice(-seconds).forEach((value, index, all) => {
    buckets[(head - (all.length - 1 - index) + seconds * 2) % seconds] = value
  })

  const advance = (ms: number) => {
    const second = Math.floor(ms / 1000)
    if (second <= head) return
    for (let step = Math.min(second - head, seconds); step > 0; step--) buckets[(second - step + 1) % seconds] = 0
    head = second
  }

  return {
    add(count, ms) {
      advance(ms)
      buckets[Math.floor(ms / 1000) % seconds] = (buckets[Math.floor(ms / 1000) % seconds] ?? 0) + count
    },
    rate(ms, window) {
      advance(ms)
      let total = 0
      for (let back = 1; back <= window; back++) total += buckets[(head - back + seconds) % seconds] ?? 0
      return total / window
    },
    values(ms) {
      advance(ms)
      const out: number[] = []
      for (let back = seconds - 1; back >= 1; back--) out.push(buckets[(head - back + seconds) % seconds] ?? 0)
      return out
    },
  }
}

export function ticker(root: ParentNode, everyMs: number): () => void {
  const timer = setInterval(() => {
    const now = Date.now()
    for (const element of root.querySelectorAll('time[data-ms]')) element.textContent = ago(Number(element.getAttribute('data-ms')), now)
  }, everyMs)
  return () => clearInterval(timer)
}

export type Socket = { close(): void }

export function connect(options: connect.Options): Socket {
  let socket: WebSocket | null = null
  let retryMs = options.retryMinMs
  let ping: ReturnType<typeof setInterval> | null = null
  let closed = false

  const state = (value: 'beat' | 'closed' | 'open') => {
    for (const dot of document.querySelectorAll('[data-live]')) {
      dot.setAttribute('data-state', value)
      dot.setAttribute('title', value === 'closed' ? 'reconnecting' : 'live')
    }
  }

  const open = () => {
    if (closed) return
    const url = new URL(options.path, location.href)
    url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
    const current = new WebSocket(url)
    socket = current
    current.onopen = () => {
      retryMs = options.retryMinMs
      state('open')
      ping = setInterval(() => current.readyState === WebSocket.OPEN && current.send('ping'), options.pingMs)
    }
    current.onmessage = (event) => {
      if (typeof event.data !== 'string' || event.data === 'pong') return
      state('beat')
      setTimeout(() => current.readyState === WebSocket.OPEN && state('open'), 120)
      options.onMessage(JSON.parse(event.data) as unknown)
    }
    current.onclose = () => {
      if (ping !== null) clearInterval(ping)
      state('closed')
      if (closed) return
      setTimeout(open, retryMs)
      retryMs = Math.min(retryMs * 2, options.retryMaxMs)
    }
  }

  open()
  return {
    close() {
      closed = true
      socket?.close()
    },
  }
}

export declare namespace connect {
  type Options = {
    onMessage(message: unknown): void
    path: string
    pingMs: number
    retryMaxMs: number
    retryMinMs: number
  }
}
