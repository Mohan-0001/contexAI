import React, { useMemo, useState } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { Check, Copy, ExternalLink } from 'lucide-react'
import PdfAttachmentCard from './PdfAttachmentCard'
import PptAttachmentCard from './PptAttachmentCard'
import { isPdfUrl } from '../../utils/pdf'
import { isPptUrl } from '../../utils/ppt'

const parseMessagePayload = (content, images) => {
  let text = ''
  let rawImages = Array.isArray(images) ? images : []

  if (typeof content === 'string') {
    const trimmed = content.trim()
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        const parsed = JSON.parse(trimmed)
        if (parsed && typeof parsed === 'object' && ('answer' in parsed || 'images' in parsed)) {
          text = typeof parsed.answer === 'string' ? parsed.answer : JSON.stringify(parsed.answer ?? '')
          if (Array.isArray(parsed.images) && parsed.images.length > 0) {
            rawImages = rawImages.length > 0 ? rawImages : parsed.images
          }
        } else {
          text = content
        }
      } catch {
        text = content
      }
    } else {
      text = content
    }
  } else if (content && typeof content === 'object' && !Array.isArray(content)) {
    text = typeof content.answer === 'string' ? content.answer : JSON.stringify(content.answer ?? content)
    if (Array.isArray(content.images) && content.images.length > 0) {
      rawImages = rawImages.length > 0 ? rawImages : content.images
    }
  } else {
    text = JSON.stringify(content ?? '')
  }

  const seen = new Set()
  const imageList = rawImages
    .map((img) => {
      if (typeof img === 'string') {
        return { url: img.trim(), alt: 'Search result image' }
      }
      if (img?.url && typeof img.url === 'string') {
        return { url: img.url.trim(), alt: img.description || 'Search result image' }
      }
      return null
    })
    .filter((img) => {
      if (!img?.url || seen.has(img.url)) return false
      seen.add(img.url)
      return true
    })

  return { text, imageList }
}

function MessageBubble({ role, content, images = [] }) {
  const isUser = role === 'user'
  const [failedUrls, setFailedUrls] = useState(() => new Set())

  const { text, imageList } = useMemo(
    () => parseMessagePayload(content, images),
    [content, images]
  )

  const pdfUrl = !isUser && isPdfUrl(text) ? text.trim() : null
  const pptUrl = !isUser && isPptUrl(text) ? text.trim() : null
  const hasAttachment = Boolean(pdfUrl || pptUrl)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)

  const [copiedCode, setCopiedCode] = useState('')
  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(code)
      setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? '' : prev))
      }, 2000)
    } catch (err) {
      console.error('Failed to copy code:', err)
    }
  }

  const visibleImages = imageList.filter((img) => !failedUrls.has(img.url))

  const handleImageError = (url) => {
    setFailedUrls((prev) => {
      if (prev.has(url)) return prev
      const next = new Set(prev)
      next.add(url)
      return next
    })
  }

  const gridCols =
    visibleImages.length === 1
      ? 'grid-cols-1'
      : visibleImages.length === 2
        ? 'grid-cols-2'
        : 'grid-cols-2 sm:grid-cols-3'

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`${
          hasAttachment
            ? isPreviewOpen
              ? 'w-full max-w-[92%] md:max-w-[680px]'
              : 'w-full max-w-[88%] md:max-w-[460px]'
            : 'max-w-[78%] md:max-w-[72%]'
        } px-4 py-3 rounded-2xl text-[13.5px] leading-relaxed break-words transition-all duration-200 ${isUser
            ? 'bg-gradient-to-br from-indigo-500 to-violet-700 text-white rounded-tr-sm whitespace-pre-wrap'
            : hasAttachment
              ? 'bg-gradient-to-br from-white/[0.06] to-white/[0.025] border border-white/[0.09] text-slate-200 rounded-tl-sm shadow-lg shadow-black/20'
              : 'bg-white/[0.04] border border-white/[0.07] text-slate-200 rounded-tl-sm'
          }`}
      >
        {visibleImages.length > 0 && (
          <div className={`mb-3 grid ${gridCols} gap-2`}>
            {visibleImages.map((img, idx) => (
              <a
                key={`${img.url}-${idx}`}
                href={img.url}
                target="_blank"
                rel="noopener noreferrer"
                title={img.alt}
                className="group relative block overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] hover:border-indigo-500/50 transition-colors"
              >
                <img
                  src={img.url}
                  alt={img.alt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => handleImageError(img.url)}
                  className="w-full h-32 object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                />
              </a>
            ))}
          </div>
        )}
        {pdfUrl ? (
          <PdfAttachmentCard
            url={pdfUrl}
            isPreviewOpen={isPreviewOpen}
            onTogglePreview={() => setIsPreviewOpen((prev) => !prev)}
          />
        ) : pptUrl ? (
          <PptAttachmentCard
            url={pptUrl}
            isPreviewOpen={isPreviewOpen}
            onTogglePreview={() => setIsPreviewOpen((prev) => !prev)}
          />
        ) : (
        <div className="space-y-2">
          <Markdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ children }) => (
                <h1 className="text-2xl font-bold mt-5 mb-3">{children}</h1>
              ),
              h2: ({ children }) => (
                <h2 className="text-xl font-semibold mt-4 mb-2">{children}</h2>
              ),
              h3: ({ children }) => (
                <h3 className="text-lg font-semibold mt-3 mb-2">{children}</h3>
              ),
              p: ({ children }) => (
                <p className="mb-3 last:mb-0 whitespace-pre-wrap break-words">{children}</p>
              ),
              ul: ({ children }) => (
                <ul className="list-disc pl-5 space-y-1 my-2">{children}</ul>
              ),
              ol: ({ children }) => (
                <ol className="list-decimal pl-5 space-y-1 my-2">{children}</ol>
              ),
              blockquote: ({ children }) => (
                <blockquote className="border-l-2 border-indigo-400/60 pl-3 my-3 text-slate-300 italic">
                  {children}
                </blockquote>
              ),
              table: ({ children }) => (
                <div className="overflow-x-auto my-4">
                  <table className="min-w-full border border-white/10 text-left text-xs">
                    {children}
                  </table>
                </div>
              ),
              th: ({ children }) => (
                <th className="border border-white/10 bg-white/5 px-3 py-2 font-semibold text-left">
                  {children}
                </th>
              ),
              td: ({ children }) => (
                <td className="border border-white/10 px-3 py-2">{children}</td>
              ),
              a: ({ href, children }) => (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-400 hover:text-indigo-300 underline inline-flex items-center gap-1"
                >
                  {children}
                  <ExternalLink size={13} />
                </a>
              ),
              pre: ({ children }) => <>{children}</>,
              code: ({ className, children, ...props }) => {
                const rawValue = String(children ?? '').replace(/\n$/, '')
                const match = /language-(\w+)/.exec(className || '')
                const isInline = !match && !rawValue.includes('\n')

                if (isInline) {
                  return (
                    <code
                      className={`px-1.5 py-0.5 rounded font-mono text-[12.5px] ${
                        isUser
                          ? 'bg-white/20 text-white'
                          : 'bg-white/10 text-pink-300'
                      }`}
                      {...props}
                    >
                      {rawValue}
                    </code>
                  )
                }

                const language = match ? match[1] : 'text'

                return (
                  <div className="my-4 overflow-hidden rounded-xl border border-white/10 bg-[#111318]">
                    <div className="flex items-center justify-between border-b border-white/10 bg-[#1b1d24] px-4 py-2">
                      <span className="uppercase text-[11px] font-medium tracking-wider text-slate-400">
                        {language}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyCode(rawValue)}
                        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-100 transition-colors cursor-pointer bg-transparent border-none p-0"
                      >
                        {copiedCode === rawValue ? (
                          <>
                            <Check size={14} className="text-emerald-400" />
                            <span className="text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy size={14} />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                    <SyntaxHighlighter
                      style={oneDark}
                      language={language}
                      PreTag="div"
                      customStyle={{
                        margin: 0,
                        padding: '1rem',
                        background: 'transparent',
                        fontSize: '0.8125rem',
                        lineHeight: '1.6',
                      }}
                    >
                      {rawValue}
                    </SyntaxHighlighter>
                  </div>
                )
              },
            }}
          >
            {text}
          </Markdown>
        </div>
        )}
      </div>
    </div>
  )
}

export default MessageBubble
