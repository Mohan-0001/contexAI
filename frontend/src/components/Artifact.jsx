
import {
  Check,
  Code2,
  Copy,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react'

import Editor, { loader } from '@monaco-editor/react'
import * as monaco from 'monaco-editor'
import editorWorker from 'monaco-editor/editor/editor.worker.js?worker'
import jsonWorker from 'monaco-editor/language/json/json.worker.js?worker'
import cssWorker from 'monaco-editor/language/css/css.worker.js?worker'
import htmlWorker from 'monaco-editor/language/html/html.worker.js?worker'
import tsWorker from 'monaco-editor/language/typescript/ts.worker.js?worker'
import { motion } from 'motion/react'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useSelector } from 'react-redux'

self.MonacoEnvironment = {
  getWorker(_, label) {
    if (label === 'json') return new jsonWorker()
    if (label === 'css' || label === 'scss' || label === 'less') return new cssWorker()
    if (label === 'html' || label === 'handlebars' || label === 'razor') return new htmlWorker()
    if (label === 'typescript' || label === 'javascript') return new tsWorker()
    return new editorWorker()
  },
}

loader.config({ monaco })

const MIN_PANEL_WIDTH = 280
const COLLAPSED_WIDTH = 48

function getMaxPanelWidth() {
  if (typeof window === 'undefined') return 900
  return Math.max(MIN_PANEL_WIDTH, Math.round(window.innerWidth * 0.75))
}

function getInitialPanelWidth() {
  if (typeof window === 'undefined') return 480
  return Math.min(Math.max(400, Math.round(window.innerWidth * 0.4)), getMaxPanelWidth())
}

function clampWidth(width) {
  return Math.min(Math.max(width, MIN_PANEL_WIDTH), getMaxPanelWidth())
}

function getEditorLanguage(fileName = '') {
  const lower = fileName.toLowerCase()
  if (/\.html?$/.test(lower)) return 'html'
  if (/\.css$/.test(lower)) return 'css'
  if (/\.(js|mjs|cjs|jsx)$/.test(lower)) return 'javascript'
  if (/\.(ts|tsx)$/.test(lower)) return 'typescript'
  if (/\.json$/.test(lower)) return 'json'
  if (/\.md$/.test(lower)) return 'markdown'
  if (/\.py$/.test(lower)) return 'python'
  if (/\.(svg|xml)$/.test(lower)) return 'xml'
  return 'plaintext'
}

function normalizeArtifacts(artifacts) {
  if (!artifacts) return { title: 'Artifact', files: [] }

  // Your Redux state stores artifacts as an array of artifact objects.
  if (Array.isArray(artifacts)) {
    const artifact = artifacts[0]

    if (!artifact) return { title: 'Artifact', files: [] }

    return {
      title: artifact.title || 'Artifact',
      files: (artifact.files || []).map((file, idx) => ({
        name: file?.name || file?.filename || `file-${idx + 1}`,
        content: file?.content ?? file?.code ?? '',
      })),
    }
  }

  const files = Array.isArray(artifacts.files) ? artifacts.files : []

  return {
    title: artifacts.title || files[0]?.name || 'Artifact',
    files: files.map((file, idx) => ({
      name: file?.name || file?.filename || `file-${idx + 1}`,
      content: file?.content ?? file?.code ?? '',
    })),
  }
}

function buildPreview(files, fallbackCode) {
  if (!files.length) {
    return { srcDoc: fallbackCode, allowScripts: false }
  }

  const htmlFile = files.find((file) => /\.html?$/i.test(file.name))
  const cssFiles = files.filter((file) => /\.css$/i.test(file.name))
  const jsFiles = files.filter((file) => /\.(js|mjs)$/i.test(file.name))

  if (!htmlFile && !cssFiles.length && !jsFiles.length) {
    return { srcDoc: fallbackCode, allowScripts: false }
  }

  const cssBlock = cssFiles
    .map((file) => `<style>${file.content}</style>`)
    .join('\n')

  const jsBlock = jsFiles
    .map((file) => `<script>${file.content}</script>`)
    .join('\n')

  if (htmlFile) {
    let html = htmlFile.content

    if (cssBlock) {
      html = html.includes('</head>')
        ? html.replace('</head>', `${cssBlock}\n</head>`)
        : `${cssBlock}\n${html}`
    }

    if (jsBlock) {
      html = html.includes('</body>')
        ? html.replace('</body>', `${jsBlock}\n</body>`)
        : `${html}\n${jsBlock}`
    }

    return {
      srcDoc: html,
      allowScripts: jsFiles.length > 0,
    }
  }

  return {
    srcDoc: `<!doctype html><html><head>${cssBlock}</head><body>${jsBlock}</body></html>`,
    allowScripts: jsFiles.length > 0,
  }
}

function Artifact() {
  const [collapsed, setCollapsed] = useState(false)
  const [copied, setCopied] = useState(false)
  const [tab, setTab] = useState('code')
  const [activeFileIndex, setActiveFileIndex] = useState(0)
  const [panelWidth, setPanelWidth] = useState(getInitialPanelWidth)
  const [isResizing, setIsResizing] = useState(false)

  const copyTimerRef = useRef(null)

  const { artifacts } = useSelector((state) => state.message)

  const { title, files } = useMemo(
    () => normalizeArtifacts(artifacts),
    [artifacts]
  )

  const artifactKey = `${title}-${files.map((file) => file.name).join('|')}`

  useEffect(() => {
    setActiveFileIndex(0)
  }, [artifactKey])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    const handleWindowResize = () => {
      setPanelWidth((prev) => clampWidth(prev))
    }

    window.addEventListener('resize', handleWindowResize)
    return () => window.removeEventListener('resize', handleWindowResize)
  }, [])

  useEffect(() => {
    if (!isResizing) return

    const previousUserSelect = document.body.style.userSelect
    const previousCursor = document.body.style.cursor
    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'col-resize'

    const handlePointerMove = (e) => {
      setPanelWidth(clampWidth(window.innerWidth - e.clientX))
    }

    const handlePointerUp = () => {
      setIsResizing(false)
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('pointercancel', handlePointerUp)

    return () => {
      document.body.style.userSelect = previousUserSelect
      document.body.style.cursor = previousCursor
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointercancel', handlePointerUp)
    }
  }, [isResizing])

  const handleResizeStart = (e) => {
    e.preventDefault()
    setIsResizing(true)
  }

  const safeIndex = Math.min(activeFileIndex, Math.max(files.length - 1, 0))
  const activeFile = files[safeIndex]
  const artifactCode = activeFile?.content ?? ''

  // IMPORTANT: All hooks execute before any conditional return.
  const preview = useMemo(
    () => buildPreview(files, artifactCode),
    [files, artifactCode]
  )

  const handleCopy = async () => {
    if (!artifactCode || !navigator?.clipboard) return

    try {
      await navigator.clipboard.writeText(artifactCode)
      setCopied(true)

      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }

      copyTimerRef.current = setTimeout(() => {
        setCopied(false)
      }, 1500)
    } catch (error) {
      console.error('Clipboard copy failed:', error)
    }
  }

  // Conditional return is now AFTER all hooks.
  if (!files.length) return null

  return (
    <motion.div
      initial={{ width: collapsed ? COLLAPSED_WIDTH : panelWidth }}
      animate={{ width: collapsed ? COLLAPSED_WIDTH : panelWidth }}
      transition={{
        duration: isResizing ? 0 : 0.25,
        ease: 'easeInOut',
      }}
      style={{ maxWidth: '75vw' }}
      className="relative hidden lg:flex h-full border-l border-white/[0.06] flex-col overflow-hidden shrink-0"
    >
      {!collapsed && (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize artifact panel"
          onPointerDown={handleResizeStart}
          className={`absolute left-0 top-0 bottom-0 w-1.5 z-30 cursor-col-resize transition-colors duration-150 ${
            isResizing
              ? 'bg-indigo-500/70'
              : 'bg-transparent hover:bg-indigo-500/40'
          }`}
        />
      )}
      {!collapsed ? (
        <div className="flex flex-col h-full bg-[#0d0f14]">

          {/* Header */}
          <div className="h-14 px-4 border-b border-white/[0.06] flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer shrink-0"
              aria-label="Collapse artifact panel"
            >
              <PanelRightClose size={16} />
            </button>

            <div className="flex items-center gap-2 flex-1 min-w-0">
              <div className="flex items-center justify-center w-6 h-6 rounded-md bg-indigo-500/10 border border-indigo-500/20 shrink-0">
                <Code2 className="text-indigo-400" size={12} />
              </div>

              <div className="text-[13px] font-medium text-slate-200 truncate">
                {title}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium text-slate-400 hover:text-slate-200 hover:bg-white/[0.05] rounded-lg transition-colors duration-150 bg-transparent border-none cursor-pointer"
              aria-label="Copy artifact"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          {/* File tabs */}
          {files.length > 1 && (
            <div className="flex border-b border-white/[0.06] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden shrink-0">
              {files.map((file, index) => {
                const isActive = index === safeIndex

                return (
                  <button
                    key={`${file.name}-${index}`}
                    type="button"
                    onClick={() => setActiveFileIndex(index)}
                    className={`px-4 py-2.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 border-r border-white/[0.05] cursor-pointer bg-transparent ${
                      isActive
                        ? 'text-indigo-400 border-b-2 border-b-indigo-500'
                        : 'text-slate-400 hover:text-slate-200 border-b-2 border-b-transparent'
                    }`}
                  >
                    {file.name}
                  </button>
                )
              })}
            </div>
          )}

          {/* Code / Preview tabs */}
          <div className="px-4 py-2 border-b border-white/[0.06] shrink-0">
            <div className="flex items-center gap-1 bg-white/[0.04] border border-white/[0.06] p-1 rounded-lg">
              {['code', 'preview'].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTab(item)}
                  className={`flex-1 py-1 text-[11px] font-medium rounded-md transition-colors duration-150 border-none cursor-pointer ${
                    tab === item
                      ? 'bg-white/[0.08] text-slate-100'
                      : 'bg-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {item === 'code' ? 'Code' : 'Preview'}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className={`relative flex-1 min-h-0 ${tab === 'code' ? 'overflow-hidden' : 'overflow-auto p-4 text-xs text-slate-300'}`}>
            {isResizing && <div className="absolute inset-0 z-20 cursor-col-resize" />}
            {tab === 'code' ? (
              <Editor
                height="100%"
                width="100%"
                path={activeFile?.name}
                language={getEditorLanguage(activeFile?.name)}
                value={artifactCode}
                theme="vs-dark"
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontSize: 13,
                  wordWrap: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  renderLineHighlight: 'none',
                  padding: { top: 12, bottom: 12 },
                }}
              />
            ) : (
              <iframe
                title={title}
                sandbox={preview.allowScripts ? 'allow-scripts' : ''}
                srcDoc={preview.srcDoc}
                className="w-full h-full border-0 bg-white rounded"
              />
            )}
          </div>
        </div>
      ) : (
        <div className="hidden lg:flex h-full bg-[#0d0f14] flex-col items-center py-4 gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer shrink-0"
            aria-label="Expand artifact panel"
          >
            <PanelRightOpen size={16} />
          </button>

          <div
            className="text-[10px] font-medium text-slate-600 tracking-widest uppercase whitespace-nowrap"
            style={{
              writingMode: 'vertical-lr',
              transform: 'rotate(180deg)',
            }}
          >
            {title}
          </div>
        </div>
      )}
    </motion.div>
  )
}

export default Artifact
