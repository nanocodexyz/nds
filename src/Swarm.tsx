import type { ReactNode } from 'react'
import { ago, plural, rate, sparkHeight, sparkPath, sparkWidth } from './Format.ts'
import { pulse as beat, style, variants, vars } from './zyzz.config.ts'

export type Crumb = { href: string; label: string }

export function Bar(props: Bar.Props) {
  return (
    <header {...styles.bar()}>
      <a href={props.home.href} {...styles.brand()}>
        {props.home.label}
      </a>
      {props.crumbs.map((crumb) => (
        <span key={crumb.href} {...styles.crumb()}>
          <span aria-hidden="true" {...styles.separator()}>
            /
          </span>
          <a href={crumb.href}>{crumb.label}</a>
        </span>
      ))}
      <span aria-label="live" data-live="" role="status" title="connecting" {...styles.live()} />
    </header>
  )
}

export declare namespace Bar {
  type Props = {
    crumbs: readonly Crumb[]
    home: Crumb
  }
}

export function Nav(props: Nav.Props) {
  return (
    <nav aria-label={props.label} {...styles.nav()}>
      {props.items.map((item) => (
        <a
          aria-current={item.href === props.current ? 'page' : undefined}
          href={item.href}
          key={item.href}
          {...styles.tab({ current: item.href === props.current })}
        >
          {item.label}
        </a>
      ))}
    </nav>
  )
}

export declare namespace Nav {
  type Props = {
    current: string
    items: readonly Crumb[]
    label: string
  }
}

export function Main(props: Main.Props) {
  return <main {...styles.main()}>{props.children}</main>
}

export declare namespace Main {
  type Props = { children?: ReactNode }
}

export function Toolbar(props: Toolbar.Props) {
  return <div {...styles.toolbar()}>{props.children}</div>
}

export declare namespace Toolbar {
  type Props = { children?: ReactNode }
}

export function Stats(props: Stats.Props) {
  return <dl {...styles.stats()}>{props.children}</dl>
}

export declare namespace Stats {
  type Props = { children: ReactNode }
}

export function Stat(props: Stat.Props) {
  return (
    <div {...styles.stat()}>
      <dt {...styles.statLabel()}>{props.label}</dt>
      <dd data-slot={props.slot} {...styles.statValue({ tone: props.tone ?? 'text' })}>
        {props.value}
      </dd>
      {props.children}
    </div>
  )
}

export declare namespace Stat {
  type Props = {
    children?: ReactNode
    label: string
    slot?: string | undefined
    tone?: Tone | undefined
    value: ReactNode
  }
}

export type Tone = 'accent' | 'agent' | 'middle' | 'text'

export function Sparkline(props: Sparkline.Props) {
  return (
    <svg
      aria-label={props.label}
      data-slot={props.slot}
      data-sparkline=""
      preserveAspectRatio="none"
      role="img"
      viewBox={`0 0 ${sparkWidth} ${sparkHeight}`}
      {...styles.sparkline()}
    >
      <path d={sparkPath(props.values, 'area')} {...styles.sparkArea()} />
      <path d={sparkPath(props.values, 'line')} {...styles.sparkLine()} />
    </svg>
  )
}

export declare namespace Sparkline {
  type Props = {
    label: string
    slot?: string | undefined
    values: readonly number[]
  }
}

export function Section(props: Section.Props) {
  return (
    <section aria-label={props.title} {...styles.section()}>
      <h2 {...styles.sectionHead()}>
        {props.live && <span aria-hidden="true" {...styles.pulse()} />}
        {props.title}
        {props.meta !== undefined && <span {...styles.sectionMeta()}>{props.meta}</span>}
      </h2>
      {props.children}
    </section>
  )
}

export declare namespace Section {
  type Props = {
    children: ReactNode
    live?: boolean | undefined
    meta?: ReactNode
    title: string
  }
}

export function Stream(props: Stream.Props) {
  return (
    <ol data-stream={props.name} {...styles.stream()}>
      {props.children}
    </ol>
  )
}

export declare namespace Stream {
  type Props = {
    children?: ReactNode
    name: string
  }
}

export type LandItem = {
  author: string
  files: number
  href: string
  message: string
  paths: readonly { deleted: boolean; path: string }[]
  rebased: boolean
  refName: string
  repo?: { href: string; name: string } | undefined
  rounds: number
  time: number
}

export function Land(props: Land.Props) {
  const { land, now } = props
  const extra = land.files - land.paths.length

  return (
    <li data-row="" {...styles.land()}>
      <div {...styles.head()}>
        {land.repo && (
          <a data-slot="repo" href={land.repo.href} {...styles.repo()}>
            {land.repo.name}
          </a>
        )}
        <span data-slot="ref" {...styles.ref()}>
          {land.refName}
        </span>
        <a data-slot="message" href={land.href} {...styles.message()}>
          {land.message}
        </a>
      </div>
      <div {...styles.meta()}>
        <span data-slot="author" {...styles.author()}>
          {land.author}
        </span>
        <span data-slot="files">{plural(land.files, 'file')}</span>
        <span data-slot="mode" data-tone={land.rebased ? 'accent' : 'agent'} {...styles.badge()}>
          {land.rebased ? 'rebased' : 'fast-forward'}
        </span>
        <span data-slot="rounds" hidden={land.rounds < 2} {...styles.badge()}>
          {`${land.rounds} rounds`}
        </span>
        <Time ms={land.time} now={now} />
      </div>
      <ul data-slot="paths" {...styles.paths()}>
        {land.paths.map((entry) => (
          <li data-deleted={entry.deleted ? '' : undefined} key={entry.path} {...styles.path()}>
            {entry.path}
          </li>
        ))}
        {extra > 0 && <li {...styles.path()}>{`+${extra}`}</li>}
      </ul>
    </li>
  )
}

export declare namespace Land {
  type Props = {
    land: LandItem
    now: number
  }
}

export function More(props: More.Props) {
  return (
    <li data-row="" {...styles.more()}>
      <span data-slot="count" {...styles.count()}>{`+${props.count}`}</span>
      <span data-slot="label">{props.label}</span>
    </li>
  )
}

export declare namespace More {
  type Props = {
    count: number
    label: string
  }
}

export function Time(props: Time.Props) {
  return (
    <time data-ms={props.ms} data-slot="time" dateTime={new Date(props.ms).toISOString()} {...styles.time()}>
      {ago(props.ms, props.now)}
    </time>
  )
}

export declare namespace Time {
  type Props = {
    ms: number
    now: number
  }
}

export type RepoItem = {
  href: string
  lands: number
  last: { author: string; message: string } | null
  name: string
  rates: readonly number[]
  updated: number
}

export function Repos(props: Repos.Props) {
  return (
    <ol data-stream="repos" {...styles.repos()}>
      {props.children}
    </ol>
  )
}

export declare namespace Repos {
  type Props = { children?: ReactNode }
}

export function Repo(props: Repo.Props) {
  const { now, repo } = props

  return (
    <li data-key={repo.name} data-row="" {...styles.card()}>
      <a href={repo.href} {...styles.cardLink()}>
        <span {...styles.cardTop()}>
          <span data-slot="name" {...styles.cardName()}>
            {repo.name}
          </span>
          <Sparkline label={`lands per second on ${repo.name}`} slot="spark" values={repo.rates} />
        </span>
        <span {...styles.meta()}>
          <span data-slot="lands">{plural(repo.lands, 'land')}</span>
          <span data-slot="rate" {...styles.rate()}>
            {rate(repo.rates[repo.rates.length - 1] ?? 0)}
          </span>
          {repo.updated > 0 && <Time ms={repo.updated} now={now} />}
        </span>
        <span data-slot="last" {...styles.last()}>
          {repo.last ? `${repo.last.author}: ${repo.last.message}` : ''}
        </span>
      </a>
    </li>
  )
}

export declare namespace Repo {
  type Props = {
    now: number
    repo: RepoItem
  }
}

export function Rows(props: Rows.Props) {
  return <ol {...styles.rows()}>{props.children}</ol>
}

export declare namespace Rows {
  type Props = { children?: ReactNode }
}

export function Row(props: Row.Props) {
  return (
    <li data-row="" {...styles.row()}>
      <div {...styles.head()}>{props.title}</div>
      {props.meta !== undefined && <div {...styles.meta()}>{props.meta}</div>}
    </li>
  )
}

export declare namespace Row {
  type Props = {
    meta?: ReactNode
    title: ReactNode
  }
}

export function Badge(props: Badge.Props) {
  return (
    <span data-tone={props.tone} {...styles.badge()}>
      {props.children}
    </span>
  )
}

export declare namespace Badge {
  type Props = {
    children: ReactNode
    tone: Tone
  }
}

export function Frame(props: Frame.Props) {
  const height = props.lines === undefined ? undefined : `auto ${(props.lines * 1.25 + 2).toFixed(2)}rem`

  return (
    <section id={props.id} {...styles.frame()}>
      <header {...styles.frameHead()}>{props.head}</header>
      <div style={height === undefined ? undefined : { containIntrinsicBlockSize: height }} {...styles.frameBody()}>
        {props.html === undefined ? props.children : <div dangerouslySetInnerHTML={{ __html: props.html }} />}
      </div>
    </section>
  )
}

export declare namespace Frame {
  type Props = {
    children?: ReactNode
    head: ReactNode
    html?: string | undefined
    id?: string | undefined
    lines?: number | undefined
  }
}

export function Empty(props: Empty.Props) {
  return <div {...styles.empty()}>{props.children}</div>
}

export declare namespace Empty {
  type Props = { children: ReactNode }
}

namespace styles {
  export const bar = style({
    alignItems: 'center',
    backgroundColor: 'backdrop',
    backdropFilter: 'blur(8px) !custom',
    borderBottom: '1px solid',
    borderBottomColor: 'rule',
    display: 'flex',
    gap: 'cell',
    minWidth: '0',
    paddingBottom: 'sm',
    paddingInline: 'indent',
    paddingTop: 'max(0.5rem, env(safe-area-inset-top)) !custom',
    position: 'sticky',
    top: '0',
    whiteSpace: 'nowrap',
    zIndex: 100,
  })

  export const brand = style({ fontVariationSettings: '"wght" 700', textDecorationLine: 'none' })

  export const crumb = style({ display: 'flex', gap: 'cell', minWidth: '0', overflow: 'hidden' })

  export const separator = style({ color: 'middle' })

  export const live = style({
    backgroundColor: 'middle',
    borderRadius: '50% !custom',
    flexShrink: 0,
    height: '0.5rem !custom',
    marginLeft: 'auto !custom',
    width: '0.5rem !custom',
    selectors: {
      '&[data-state="beat"]': { backgroundColor: 'accent' },
      '&[data-state="open"]': { backgroundColor: 'agent' },
    },
  })

  export const nav = style({
    borderBottom: '1px solid',
    borderBottomColor: 'rule',
    display: 'flex',
    gap: 'cell',
    overflowX: 'auto',
    paddingBlock: 'xs',
    paddingInline: 'indent',
    scrollbarWidth: 'none',
  })

  export const tab = variants({
    base: {
      paddingInline: 'cell',
      textDecorationLine: 'none',
      whiteSpace: 'nowrap',
      ':active': { backgroundColor: 'text', color: 'bg' },
      ':hover': { backgroundColor: 'accent', color: 'onAccent' },
    },
    variants: {
      current: {
        false: {},
        true: {
          ':not(:hover)': {
            backgroundColor: 'text',
            boxShadow: `inset 0 -2px 0 ${vars.color.accent} !custom`,
            color: 'bg',
          },
        },
      },
    },
    defaultVariants: { current: false },
  })

  export const main = style({
    display: 'flex',
    flexDirection: 'column',
    gap: 'md',
    marginInline: 'auto !custom',
    maxWidth: '140ch !custom',
    paddingBottom: 'max(2rem, env(safe-area-inset-bottom)) !custom',
    paddingInline: 'indent',
    paddingTop: 'md',
    width: '100% !custom',
    '@media (min-width: 960px)': { paddingInline: 'gutter' },
  })

  export const toolbar = style({
    alignItems: 'center',
    columnGap: 'cell',
    display: 'flex',
    flexWrap: 'wrap',
    minWidth: '0',
    rowGap: 'xs',
  })

  export const stats = style({
    border: '1px solid',
    borderColor: 'rule',
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr)) !custom',
    '@media (min-width: 720px)': { gridTemplateColumns: 'repeat(4, minmax(0, 1fr)) !custom' },
  })

  export const stat = style({
    borderColor: 'rule',
    borderStyle: 'solid',
    borderWidth: '0 0 1px 1px !custom',
    contain: 'layout paint !custom',
    display: 'flex',
    flexDirection: 'column',
    marginBottom: '-1px !custom',
    marginLeft: '-1px !custom',
    minWidth: '0',
    paddingBlock: 'sm',
    paddingInline: 'cell',
  })

  export const statLabel = style({ color: 'middle' })

  export const statValue = variants({
    base: {
      fontSize: 'title',
      fontVariantNumeric: 'tabular-nums !custom',
      lineHeight: 'title',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
    variants: {
      tone: {
        accent: { color: 'accent' },
        agent: { color: 'agent' },
        middle: { color: 'middle' },
        text: { color: 'text' },
      },
    },
    defaultVariants: { tone: 'text' },
  })

  export const sparkline = style({ display: 'block', height: '1.5rem !custom', overflow: 'visible', width: '100% !custom' })

  export const sparkArea = style({ fill: `color-mix(in srgb, ${vars.color.agent} 18%, transparent) !custom` })

  export const sparkLine = style({
    fill: 'none !custom',
    stroke: 'agent',
    strokeWidth: '1.5 !custom',
    vectorEffect: 'non-scaling-stroke !custom',
  })

  export const section = style({ border: '1px solid', borderColor: 'rule', minWidth: '0' })

  export const sectionHead = style({
    alignItems: 'center',
    borderBottom: '1px solid',
    borderBottomColor: 'rule',
    display: 'flex',
    gap: 'cell',
    paddingBlock: 'xs',
    paddingInline: 'cell',
  })

  export const sectionMeta = style({
    color: 'middle',
    fontVariantNumeric: 'tabular-nums !custom',
    fontVariationSettings: '"wght" 400',
    marginLeft: 'auto !custom',
  })

  export const pulse = style({
    animationDuration: '2s',
    animationIterationCount: 'infinite',
    animationName: beat,
    backgroundColor: 'agent',
    borderRadius: '50% !custom',
    display: 'inline-block',
    height: '0.5rem !custom',
    width: '0.5rem !custom',
    '@media (prefers-reduced-motion: reduce)': { animationName: 'none' },
  })

  export const stream = style({ listStyle: 'none', minWidth: '0' })

  export const land = style({
    borderTop: '1px solid',
    borderTopColor: 'rule',
    contain: 'layout paint !custom',
    containIntrinsicBlockSize: 'auto 4.25rem !custom',
    contentVisibility: 'auto !custom',
    display: 'flex',
    flexDirection: 'column',
    gap: 'xs',
    minWidth: '0',
    paddingBlock: 'sm',
    paddingInline: 'cell',
    transition: 'background-color 1.2s ease-out !custom',
    selectors: {
      '&:first-child': { borderTop: 'none' },
      '&[data-fresh]': { backgroundColor: 'highlight', transition: 'none !custom' },
    },
  })

  export const head = style({ alignItems: 'baseline', display: 'flex', gap: 'cell', minWidth: '0' })

  export const meta = style({
    alignItems: 'center',
    color: 'middle',
    columnGap: 'cell',
    display: 'flex',
    flexWrap: 'wrap',
    rowGap: 'xs',
  })

  export const repo = style({ flexShrink: 0, fontVariationSettings: '"wght" 700' })

  export const ref = style({ color: 'agent', flexShrink: 0 })

  export const message = style({
    minWidth: '0',
    overflow: 'hidden',
    textDecorationLine: 'none',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    ':hover': { backgroundColor: 'accent', color: 'onAccent' },
  })

  export const author = style({ color: 'text' })

  export const badge = style({
    border: '1px solid',
    borderColor: 'rule',
    color: 'middle',
    paddingInline: 'cell',
    whiteSpace: 'nowrap',
    selectors: {
      '&[data-tone="accent"]': { borderColor: 'accent', color: 'accent' },
      '&[data-tone="agent"]': { borderColor: 'agent', color: 'agent' },
      '&[data-tone="text"]': { borderColor: 'text', color: 'text' },
      '&[hidden]': { display: 'none' },
    },
  })

  export const paths = style({ display: 'flex', flexWrap: 'wrap', gap: 'xs', listStyle: 'none', minWidth: '0' })

  export const path = style({
    backgroundColor: 'surface',
    color: 'middle',
    maxWidth: '100% !custom',
    overflow: 'hidden',
    paddingInline: 'cell',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    selectors: { '&[data-deleted]': { textDecorationLine: 'line-through' } },
  })

  export const more = style({
    borderTop: '1px solid',
    borderTopColor: 'rule',
    color: 'middle',
    display: 'flex',
    gap: 'cell',
    paddingBlock: 'xs',
    paddingInline: 'cell',
  })

  export const count = style({ color: 'accent', fontVariantNumeric: 'tabular-nums !custom' })

  export const time = style({ color: 'middle', fontVariantNumeric: 'tabular-nums !custom', whiteSpace: 'nowrap' })

  export const repos = style({
    display: 'grid',
    gap: 'sm',
    gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${vars.spacing.card}), 1fr)) !custom`,
    listStyle: 'none',
  })

  export const card = style({
    border: '1px solid',
    borderColor: 'rule',
    contain: 'layout paint !custom',
    minWidth: '0',
    transition: 'border-color 1.2s ease-out !custom',
    selectors: { '&[data-fresh]': { borderColor: 'agent', transition: 'none !custom' } },
  })

  export const cardLink = style({
    display: 'flex',
    flexDirection: 'column',
    gap: 'xs',
    paddingBlock: 'sm',
    paddingInline: 'cell',
    textDecorationLine: 'none',
    ':active': { backgroundColor: 'text', color: 'bg' },
  })

  export const cardTop = style({
    alignItems: 'center',
    display: 'grid',
    gap: 'cell',
    gridTemplateColumns: 'minmax(0, 1fr) 10ch !custom',
  })

  export const cardName = style({
    fontVariationSettings: '"wght" 700',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  })

  export const rate = style({ color: 'agent', fontVariantNumeric: 'tabular-nums !custom' })

  export const last = style({ color: 'middle', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' })

  export const rows = style({ listStyle: 'none', minWidth: '0' })

  export const row = style({
    borderTop: '1px solid',
    borderTopColor: 'rule',
    display: 'flex',
    flexDirection: 'column',
    gap: 'xs',
    minWidth: '0',
    paddingBlock: 'sm',
    paddingInline: 'cell',
    selectors: { '&:first-child': { borderTop: 'none' } },
  })

  export const frame = style({ border: '1px solid', borderColor: 'rule', minWidth: '0', scrollMarginTop: 'nav' })

  export const frameHead = style({
    alignItems: 'center',
    backgroundColor: 'surface',
    borderBottom: '1px solid',
    borderBottomColor: 'rule',
    display: 'flex',
    gap: 'cell',
    minWidth: '0',
    paddingBlock: 'xs',
    paddingInline: 'cell',
    position: 'sticky',
    top: 'nav',
    zIndex: 10,
  })

  export const frameBody = style({
    contain: 'content !custom',
    containIntrinsicBlockSize: 'auto 12rem !custom',
    contentVisibility: 'auto !custom',
    minWidth: '0',
  })

  export const empty = style({ color: 'middle', paddingBlock: 'md', paddingInline: 'cell' })
}

export { ago, plural, rate, sparkPath } from './Format.ts'
