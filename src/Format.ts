export const sparkWidth = 120
export const sparkHeight = 24

export function sparkPath(values: readonly number[], shape: 'area' | 'line'): string {
  if (values.length < 2) return ''
  const top = Math.max(...values)
  const step = sparkWidth / (values.length - 1)
  const points = values.map((value, index) => {
    const y = top === 0 ? sparkHeight : sparkHeight - (value / top) * (sparkHeight - 2)
    return `${(index * step).toFixed(1)},${y.toFixed(1)}`
  })
  const line = `M${points.join('L')}`
  return shape === 'line' ? line : `${line}L${sparkWidth},${sparkHeight}L0,${sparkHeight}Z`
}

export function plural(count: number, noun: string): string {
  return `${count.toLocaleString('en-US')} ${noun}${count === 1 ? '' : 's'}`
}

export function rate(perSecond: number): string {
  if (perSecond <= 0) return 'idle'
  return `${perSecond < 10 ? perSecond.toFixed(1) : Math.round(perSecond).toLocaleString('en-US')}/s`
}

export function ago(ms: number, now: number): string {
  const seconds = Math.max(0, Math.round((now - ms) / 1000))
  if (seconds < 5) return 'now'
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes}m`
  const hours = Math.round(minutes / 60)
  if (hours < 48) return `${hours}h`
  const days = Math.round(hours / 24)
  if (days < 60) return `${days}d`
  return new Date(ms).toISOString().slice(0, 10)
}
