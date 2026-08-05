export function timeAgo(timestamp) {
  const then = new Date(timestamp).getTime()
  if (Number.isNaN(then)) return ''

  const seconds = Math.max(0, Math.floor((Date.now() - then) / 1000))
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]

  for (const [name, size] of units) {
    const amount = Math.floor(seconds / size)
    if (amount >= 1) return `${amount} ${name}${amount > 1 ? 's' : ''} ago`
  }
  return 'just now'
}

export const fullDate = (timestamp) => new Date(timestamp).toLocaleString()

// Turns a normal YouTube / Vimeo link into something an <iframe> can play.
export function toEmbedUrl(rawUrl) {
  if (!rawUrl) return null
  let url
  try {
    url = new URL(rawUrl.trim())
  } catch {
    return null
  }

  const host = url.hostname.replace(/^www\./, '')

  if (host === 'youtu.be') return `https://www.youtube.com/embed${url.pathname}`
  if (host.endsWith('youtube.com')) {
    if (url.pathname.startsWith('/embed/')) return url.href
    if (url.pathname.startsWith('/shorts/')) {
      return `https://www.youtube.com/embed/${url.pathname.split('/')[2]}`
    }
    const id = url.searchParams.get('v')
    if (id) return `https://www.youtube.com/embed/${id}`
  }
  if (host === 'vimeo.com') return `https://player.vimeo.com/video${url.pathname}`

  return null
}
