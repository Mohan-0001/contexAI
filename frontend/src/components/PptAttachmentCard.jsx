import { useMemo, useState } from 'react'
import { Check, Copy, Download, ExternalLink, Eye, EyeOff, Loader2, Presentation } from 'lucide-react'
import { getPptMeta, getPptViewerUrl } from '../../utils/ppt'

export default function PptAttachmentCard({ url, onTogglePreview, isPreviewOpen }) {
  const { fileName, host } = useMemo(() => getPptMeta(url), [url])
  const viewerUrl = useMemo(() => getPptViewerUrl(url), [url])
  const [copied, setCopied] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy PPT link:', err)
    }
  }

  const handleDownload = async () => {
    if (isDownloading) return
    setIsDownloading(true)
    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const blob = await response.blob()
      const blobUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(blobUrl)
    } catch {
      window.open(url, '_blank', 'noopener,noreferrer')
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="shrink-0 w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400">
            <Presentation size={21} strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <p className="text-[13.5px] font-semibold text-slate-100 truncate" title={fileName}>
              {fileName}
            </p>
            <div className="flex items-center gap-2 mt-0.5 text-[11.5px] text-slate-400">
              <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 font-medium tracking-wide text-[10px]">
                PPTX
              </span>
              <span className="truncate">{host || 'Ready to download'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/[0.06]">
        <button
          type="button"
          onClick={handleDownload}
          disabled={isDownloading}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[12px] font-medium bg-gradient-to-r from-indigo-500 to-violet-600 hover:brightness-110 text-white transition-all duration-150 cursor-pointer border-none disabled:opacity-60"
        >
          {isDownloading ? (
            <Loader2 size={13.5} className="animate-spin" />
          ) : (
            <Download size={13.5} />
          )}
          {isDownloading ? 'Downloading...' : 'Download'}
        </button>

        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium text-slate-200 bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] transition-colors duration-150 no-underline"
        >
          <ExternalLink size={13.5} />
          Open
        </a>

        <button
          type="button"
          onClick={onTogglePreview}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium text-slate-300 hover:text-slate-100 bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.07] transition-colors duration-150 cursor-pointer"
        >
          {isPreviewOpen ? <EyeOff size={13.5} /> : <Eye size={13.5} />}
          {isPreviewOpen ? 'Hide Preview' : 'Preview'}
        </button>

        <button
          type="button"
          onClick={handleCopy}
          title="Copy PPTX link"
          className="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] text-slate-400 hover:text-slate-100 bg-transparent hover:bg-white/[0.06] border border-transparent hover:border-white/[0.07] transition-colors duration-150 cursor-pointer"
        >
          {copied ? (
            <>
              <Check size={13.5} className="text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy size={13.5} />
              <span>Copy link</span>
            </>
          )}
        </button>
      </div>

      {isPreviewOpen && (
        <div className="mt-1 overflow-hidden rounded-xl border border-white/[0.08] bg-[#111318]">
          <iframe
            src={viewerUrl}
            title={fileName}
            className="w-full h-[460px] bg-white border-0"
          />
          <div className="flex items-center justify-between px-3 py-2 text-[11.5px] text-slate-400 border-t border-white/[0.06] bg-white/[0.02]">
            <span>Preview not loading?</span>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1 no-underline"
            >
              Download PPTX
              <ExternalLink size={12} />
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
