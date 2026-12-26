import { Paperclip, Mic, Send } from 'lucide-react'
import { useState } from 'react'
import sendMessage from '../features/sendMessage'
import { useDispatch, useSelector } from 'react-redux'
import { addMessage } from '../redux/messageSlice'

function ChatInput({ value: controlledValue, setValue: setControlledValue }) {
  const [internalValue, setInternalValue] = useState('')
  const [isSending, setIsSending] = useState(false)
  const { selectedConversation } = useSelector((state) => state.conversation)
  const dispatch = useDispatch()

  const value = controlledValue !== undefined ? controlledValue : internalValue
  const setValue = setControlledValue !== undefined ? setControlledValue : setInternalValue

  const canSend = Boolean(value.trim()) && Boolean(selectedConversation?._id) && !isSending

  const handleSendMessage = async () => {
    const trimmed = value.trim()
    if (!trimmed || !selectedConversation?._id || isSending) return

    const payload = {
      prompt: trimmed,
      conversationId: selectedConversation._id,
    }

    dispatch(addMessage({ role: 'user', content: trimmed }))
    setValue('')
    setIsSending(true)

    try {
      const data = await sendMessage(payload)
      if (data !== null && data !== undefined) {
        dispatch(addMessage({ role: 'assistant', content: data }))
      }
    } finally {
      setIsSending(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="w-full shrink-0 px-3 md:px-5 py-4 border-t border-white/[0.06] bg-[#0d0f14]">
      <div className="max-w-4xl mx-auto flex flex-col gap-2 bg-white/[0.03] border border-white/[0.07] focus-within:border-indigo-500/40 rounded-2xl px-4 pt-3.5 pb-3 transition-colors duration-150">
        <textarea
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          value={value}
          rows={3}
          disabled={isSending}
          placeholder={
            selectedConversation
              ? 'Ask me anything...'
              : 'Select or create a chat to start messaging...'
          }
          className="w-full bg-transparent outline-none resize-none text-[14px] text-slate-200 placeholder:text-slate-600 leading-relaxed [scrollbar-width:none] [&::-webkit-scrollbar]:hidden disabled:opacity-50"
        />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Attach file"
              className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] border border-transparent hover:border-white/[0.06] transition-all duration-150 bg-transparent cursor-pointer"
            >
              <Paperclip size={16} />
            </button>
            <button
              type="button"
              aria-label="Voice input"
              className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] border border-transparent hover:border-white/[0.06] transition-all duration-150 bg-transparent cursor-pointer"
            >
              <Mic size={16} />
            </button>
          </div>

          <button
            type="button"
            disabled={!canSend}
            onClick={handleSendMessage}
            aria-label="Send message"
            className={`flex items-center justify-center w-8 h-8 rounded-lg border-none transition-all duration-150 ${
              canSend
                ? 'bg-gradient-to-br from-indigo-500 to-violet-700 hover:brightness-110 text-white cursor-pointer'
                : 'bg-white/[0.05] text-slate-600 cursor-not-allowed'
            }`}
          >
            <Send size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default ChatInput