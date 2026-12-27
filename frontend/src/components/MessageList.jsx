import { useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import MessageBubble from './MessageBubble'

const SUGGESTIONS = ['Write a Netflix clone', 'Explain Redis', 'Build a dashboard']

function MessageList({ onSelectPrompt }) {
  const { selectedConversation } = useSelector((state) => state.conversation)
  const { messages } = useSelector((state) => state.message)
  const endRef = useRef(null)

  const messageList = Array.isArray(messages) ? messages : []

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messageList.length])

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 md:px-6 py-6 bg-[#0d0f14] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {messageList.length === 0 || !selectedConversation ? (
        <div className="h-full flex flex-col items-center justify-center gap-4 text-center">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-[20px] font-semibold text-slate-100 tracking-tight">CortexAI</h1>
            <p className="text-[15px] font-medium text-slate-400 tracking-tight">How can I help you?</p>
            <p className="text-[13px] text-slate-500 max-w-[280px] leading-relaxed">
              Ask me anything - code, ideas, explanations, or just a quick question.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2 mt-1">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onSelectPrompt?.(s)}
                className="text-[12px] text-slate-400 bg-white/[0.04] border border-white/[0.07] px-3.5 py-1.5 rounded-xl hover:bg-indigo-500/10 hover:border-indigo-500/25 hover:text-slate-200 transition-colors duration-150 cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto w-full flex flex-col gap-5">
          {messageList.map((msg, i) => (
            <MessageBubble
              key={msg?._id ?? i}
              role={msg?.role}
              content={msg?.content}
              images={msg?.images}
            />
          ))}
          <div ref={endRef} />
        </div>
      )}
    </div>
  )
}

export default MessageList