export type Instant = {
  destroy(): void
  go(href: string, push: boolean): Promise<void>
  prefetch(href: string): void
}

type Page = { html: string; title: string; url: string }

type Entry = { at: number; page: Promise<Page | null> }

export const fragmentHeader = 'x-nds-fragment'
export const titleHeader = 'x-nds-title'

function attachShadowTemplates(root: ParentNode): void {
  for (const template of root.querySelectorAll('template[shadowrootmode]')) {
    if (!(template instanceof HTMLTemplateElement)) continue
    const host = template.parentElement
    if (host === null) continue
    const mode = template.getAttribute('shadowrootmode') === 'closed' ? 'closed' : 'open'
    const shadow = host.shadowRoot ?? host.attachShadow({ mode })
    shadow.replaceChildren(template.content)
    template.remove()
    attachShadowTemplates(shadow)
  }
}

function replaceHtml(root: Element, html: string): void {
  const holder = document.createElement('div')
  if ('setHTMLUnsafe' in holder && typeof holder.setHTMLUnsafe === 'function') {
    holder.setHTMLUnsafe(html)
    root.replaceChildren(...holder.childNodes)
    return
  }
  root.innerHTML = html
  attachShadowTemplates(root)
}

export function instant(options: instant.Options): Instant {
  const cache = new Map<string, Entry>()
  let hover: ReturnType<typeof setTimeout> | null = null
  let generation = 0

  const key = (href: string) => {
    const url = new URL(href, location.href)
    url.hash = ''
    return url.href
  }

  const load = (href: string): Promise<Page | null> =>
    fetch(href, { credentials: 'same-origin', headers: { [fragmentHeader]: '1' } })
      .then(async (response) => {
        const type = response.headers.get('content-type') ?? ''
        if (!response.ok || !type.includes('text/html')) return null
        const text = await response.text()
        if (response.headers.get(fragmentHeader) === '1')
          return { html: text, title: decodeURIComponent(response.headers.get(titleHeader) ?? ''), url: response.url }
        const parsed = new DOMParser().parseFromString(text, 'text/html')
        const root = parsed.querySelector(options.root)
        return root === null ? null : { html: root.innerHTML, title: parsed.title, url: response.url }
      })
      .catch(() => null)

  const entry = (href: string): Entry => {
    const name = key(href)
    const held = cache.get(name)
    if (held !== undefined && Date.now() - held.at < options.freshMs) return held
    const fresh = { at: Date.now(), page: load(name) }
    cache.delete(name)
    cache.set(name, fresh)
    while (cache.size > options.entriesMax) {
      const oldest = cache.keys().next().value
      if (oldest === undefined) break
      cache.delete(oldest)
    }
    return fresh
  }

  const eligible = (anchor: HTMLAnchorElement | null): URL | null => {
    if (anchor === null || anchor.target !== '' || anchor.hasAttribute('download')) return null
    if (anchor.getAttribute('data-instant') === 'off') return null
    const url = new URL(anchor.href, location.href)
    if (url.origin !== location.origin) return null
    if (url.pathname === location.pathname && url.search === location.search && url.hash !== '') return null
    return options.accept(url) ? url : null
  }

  const anchorOf = (event: Event) => (event.target instanceof Element ? event.target.closest('a') : null)

  const go = async (href: string, push: boolean) => {
    const current = ++generation
    const root = document.querySelector(options.root)
    if (root === null) {
      location.assign(href)
      return
    }
    root.setAttribute('aria-busy', 'true')
    const page = await entry(href).page
    if (current !== generation) return
    root.removeAttribute('aria-busy')
    if (page === null) {
      location.assign(href)
      return
    }
    if (push) {
      history.replaceState({ ...(history.state as object | null), scrollY }, '')
      history.pushState({ scrollY: 0 }, '', href)
    }
    const swap = () => {
      replaceHtml(root, page.html)
      document.title = page.title
      const hash = new URL(href, location.href).hash
      const target = hash === '' ? null : document.getElementById(decodeURIComponent(hash.slice(1)))
      if (target !== null) target.scrollIntoView()
      else scrollTo(0, push ? 0 : Number((history.state as { scrollY?: number } | null)?.scrollY ?? 0))
      options.onSwap(root, new URL(href, location.href))
    }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduced && 'startViewTransition' in document) document.startViewTransition(swap)
    else swap()
  }

  const over = (event: PointerEvent) => {
    const url = eligible(anchorOf(event))
    if (url === null) return
    if (hover !== null) clearTimeout(hover)
    hover = setTimeout(() => entry(url.href), options.hoverMs)
  }

  const out = () => {
    if (hover !== null) clearTimeout(hover)
    hover = null
  }

  const down = (event: Event) => {
    const url = eligible(anchorOf(event))
    if (url !== null) entry(url.href)
  }

  const click = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const url = eligible(anchorOf(event))
    if (url === null) return
    event.preventDefault()
    void go(url.href, true)
  }

  const pop = () => void go(location.href, false)

  document.addEventListener('pointerover', over)
  document.addEventListener('pointerout', out)
  document.addEventListener('pointerdown', down)
  document.addEventListener('touchstart', down, { passive: true })
  document.addEventListener('click', click)
  addEventListener('popstate', pop)
  history.scrollRestoration = 'manual'

  return {
    destroy() {
      document.removeEventListener('pointerover', over)
      document.removeEventListener('pointerout', out)
      document.removeEventListener('pointerdown', down)
      document.removeEventListener('touchstart', down)
      document.removeEventListener('click', click)
      removeEventListener('popstate', pop)
    },
    go,
    prefetch(href) {
      entry(href)
    },
  }
}

export declare namespace instant {
  type Options = {
    accept(url: URL): boolean
    entriesMax: number
    freshMs: number
    hoverMs: number
    onSwap(root: Element, url: URL): void
    root: string
  }
}
