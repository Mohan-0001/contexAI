export const isPptUrl = (value) => {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (!trimmed || /\s/.test(trimmed)) return false
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false
    const path = parsed.pathname.toLowerCase()
    return (
      path.endsWith('.pptx') ||
      path.endsWith('.ppt') ||
      (parsed.hostname.includes('cloudinary.com') &&
        path.includes('/raw/upload/') &&
        path.includes('generated-ppts'))
    )
  } catch {
    return false
  }
}

export const getPptMeta = (url) => {
  try {
    const parsed = new URL(url)
    const segments = parsed.pathname.split('/').filter(Boolean)
    const rawName = segments[segments.length - 1] || 'presentation.pptx'
    const decoded = decodeURIComponent(rawName)
    const lower = decoded.toLowerCase()
    const fileName =
      lower.endsWith('.pptx') || lower.endsWith('.ppt')
        ? decoded
        : `${decoded}.pptx`
    return { fileName, host: parsed.hostname }
  } catch {
    return { fileName: 'presentation.pptx', host: '' }
  }
}

export const getPptViewerUrl = (url) =>
  `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}`
