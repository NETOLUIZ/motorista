export const formatAverage = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
export const formatTotal = (n: number) => `${n} ${n === 1 ? 'avaliação' : 'avaliações'}`

const relative = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })
export function timeAgo(iso: string) {
  const days = Math.min(Math.round((new Date(iso).getTime() - Date.now()) / 86_400_000), 0)
  if (days > -30) return relative.format(days, 'day')
  if (days > -365) return relative.format(Math.round(days / 30), 'month')
  return relative.format(Math.round(days / 365), 'year')
}
