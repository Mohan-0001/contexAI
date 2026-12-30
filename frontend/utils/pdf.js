export const isPdfUrl = (value) => {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (!trimmed || /\s/.test(trimmed)) return false
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false
    const path = parsed.pathname.toLowerCase()
    return (
      path.endsWith('.pdf') ||
      (parsed.hostname.includes('cloudinary.com') &&
        path.includes('/raw/upload/') &&
        path.includes('generated-pdfs'))
    )
  } catch {
    return false
  }
}

export const getPdfMeta = (url) => {
  try {
    const parsed = new URL(url)
    const segments = parsed.pathname.split('/').filter(Boolean)
    const rawName = segments[segments.length - 1] || 'document.pdf'
    const decoded = decodeURIComponent(rawName)
    const fileName = decoded.toLowerCase().endsWith('.pdf') ? decoded : `${decoded}.pdf`
    return { fileName, host: parsed.hostname }
  } catch {
    return { fileName: 'document.pdf', host: '' }
  }
}
