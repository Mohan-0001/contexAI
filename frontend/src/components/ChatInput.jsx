import { Paperclip, Mic, Send, Zap, MessageSquare, Code2, Presentation, Image, Globe, FileText, Coins } from 'lucide-react'
import { useState } from 'react'
import sendMessage from '../features/sendMessage'
import { createConversation } from '../features/createConversation'
import { updateConversation } from '../features/updateConversation'
import { useDispatch, useSelector } from 'react-redux'
import { addMessage, setArtifacts } from '../redux/messageSlice'
import { setUserData, updateUserCredits } from '../redux/userSlice'
import {
  addConversation,
  setConversationTitle,
  setSelectedConversation,
  setSkipFetchConversationId,
} from '../redux/conversationSlice'

const AGENT_CREDIT_COSTS = {
  auto: 1,
  chat: 1,
  search: 5,
  coding: 10,
  pdf: 10,
  ppt: 10,
  vision: 10,
}

const buildConversationTitle = (text, maxLength = 32) => {
  const normalized = text.trim().replace(/\s+/g, ' ')
  if (!normalized) return 'New Chat'
  if (normalized.length <= maxLength) return normalized

  const words = normalized.split(' ')
  let title = ''
  for (const word of words) {
    const candidate = title ? `${title} ${word}` : word
    if (candidate.length > maxLength) break
    title = candidate
  }

  if (!title) {
    return `${normalized.slice(0, maxLength - 3).trimEnd()}...`
  }

  return `${title}...`
}

function ChatInput({ value: controlledValue, setValue: setControlledValue, onLoginClick, onBillingClick }) {
  const [internalValue, setInternalValue] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [selectedAgent, setSelectedAgent] = useState('Auto')
  const [creditWarning, setCreditWarning] = useState(null)
  const { selectedConversation } = useSelector((state) => state.conversation)
  const { userData } = useSelector((state) => state.user)
  const dispatch = useDispatch()

  const value = controlledValue !== undefined ? controlledValue : internalValue
  const setValue = setControlledValue !== undefined ? setControlledValue : setInternalValue

  const selectedAgentId = selectedAgent.toLowerCase()
  const requiredCredits = AGENT_CREDIT_COSTS[selectedAgentId] ?? 10
  const availableCredits = userData?.credits ?? 0
  const hasNoCredits = Boolean(userData) && availableCredits <= 0
  const hasInsufficientForAgent = Boolean(userData) && availableCredits < requiredCredits

  const canSend = Boolean(value.trim()) && !isSending && !hasNoCredits

  const handleSendMessage = async () => {
    const trimmed = value.trim()
    if (!trimmed || isSending) return

    if (!userData) {
      onLoginClick?.()
      return
    }

    if (availableCredits < requiredCredits) {
      setCreditWarning(
        availableCredits <= 0
          ? 'You have 0 credits remaining. Upgrade your plan to continue chatting.'
          : `${selectedAgent} requires ${requiredCredits} credits, but you only have ${availableCredits}.`
      )
      onBillingClick?.()
      return
    }

    setCreditWarning(null)
    const generatedTitle = buildConversationTitle(trimmed)
    setValue('')
    setIsSending(true)

    try {
      let activeConversationId = selectedConversation?._id

      if (!activeConversationId) {
        const createdRes = await createConversation()
        const created = createdRes?.conversation ?? (createdRes?._id ? createdRes : null)

        if (createdRes?.success === false || !created?._id) {
          setValue(trimmed)
          return
        }

        const conversationWithTitle = { ...created, title: generatedTitle }
        activeConversationId = created._id

        dispatch(setSkipFetchConversationId(created._id))
        dispatch(addConversation(conversationWithTitle))
        dispatch(setSelectedConversation(conversationWithTitle))
        dispatch(addMessage({ role: 'user', content: trimmed }))

        const updatedRes = await updateConversation({
          id: created._id,
          title: generatedTitle,
        })
        if (updatedRes?.conversation?.title) {
          dispatch(
            setConversationTitle({
              conversationId: created._id,
              title: updatedRes.conversation.title,
            })
          )
        }
      } else {
        dispatch(addMessage({ role: 'user', content: trimmed }))

        const currentTitle = selectedConversation?.title?.trim()
        if (!currentTitle || currentTitle === 'New Chat') {
          dispatch(
            setConversationTitle({
              conversationId: activeConversationId,
              title: generatedTitle,
            })
          )
          await updateConversation({
            id: activeConversationId,
            title: generatedTitle,
          })
        }
      }

      const data = await sendMessage({
        prompt: trimmed,
        conversationId: activeConversationId,
        agent: selectedAgentId,
      })

      if (data?.insufficientCredits) {
        dispatch(updateUserCredits({ credits: data.credits ?? 0 }))
        setCreditWarning(data.message || 'Insufficient credits. Please buy a plan to continue.')
        onBillingClick?.()
        return
      }

      if (data !== null && data !== undefined) {
        if (data.user) {
          dispatch(setUserData(data.user))
        } else if (data.credits !== undefined) {
          dispatch(
            updateUserCredits({
              credits: data.credits,
              totalCredits: data.totalCredits,
            })
          )
        }

        const isStructured = typeof data === 'object' && !Array.isArray(data)
        const nextArtifacts = isStructured && Array.isArray(data.artifacts) ? data.artifacts : []
        if (nextArtifacts.length > 0) {
          dispatch(setArtifacts(nextArtifacts))
        }
        dispatch(
          addMessage({
            role: 'assistant',
            content: isStructured ? (data.answer ?? '') : data,
            images: isStructured && Array.isArray(data.images) ? data.images : [],
            artifacts: nextArtifacts,
          })
        )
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


  const agents = [
    {
      id: "auto",
      icon: Zap,
      label: "Auto",
    },

    {
      id: "chat",
      icon: MessageSquare,
      label: "Chat",
    },

    {
      id: "coding",
      icon: Code2,
      label: "Coding",
    },

    {
      id: "pdf",
      icon: FileText,
      label: "PDF",
    },

    {
      id: "ppt",
      icon: Presentation, // currently being typed as `pre` with autocomplete open
      label: "PPT",
    },

    {
      id: "vision", // partially covered by autocomplete
      icon: Image, // partially covered by autocomplete
      label: "Vision", // partially covered by autocomplete
    },

    {
      id: "search", // partially covered by autocomplete
      icon: Globe, // partially covered by autocomplete
      label: "Search", // partially covered by autocomplete
    },
  ];


  return (
    <div className="w-full shrink-0 px-3 md:px-5 py-4 border-t border-white/[0.06] bg-[#0d0f14]">
      {(hasNoCredits || hasInsufficientForAgent || creditWarning) && (
        <div className="max-w-4xl mx-auto mb-3 flex items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
          <div className="flex items-center gap-2">
            <Coins size={15} className="text-amber-400 shrink-0" />
            <span>
              {creditWarning ||
                (hasNoCredits
                  ? 'You have 0 credits left. Buy a plan to continue chatting.'
                  : `${selectedAgent} requires ${requiredCredits} credits (you have ${availableCredits}).`)}
            </span>
          </div>
          <button
            type="button"
            onClick={onBillingClick}
            className="shrink-0 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:brightness-110 transition-all cursor-pointer"
          >
            Buy Credits
          </button>
        </div>
      )}

      <div className="max-w-4xl mx-auto flex flex-col gap-2 bg-white/[0.03] border border-white/[0.07] focus-within:border-indigo-500/40 rounded-2xl px-4 pt-3.5 pb-3 transition-colors duration-150">
        <div className="flex w-[80%] gap-2 pr-2 flex-wrap">
          {agents.map((agent) => {
            const isActive = selectedAgent === agent.label;
            const Icon = agent.icon;
            return (
              <div
                key={agent.id}
                onClick={() => {
                  setSelectedAgent(agent.label);
                  setCreditWarning(null);
                }}
                className={`flex-shrink-0 cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium border transition-all ${isActive
                  ? "bg-gradient-to-r from-indigo-500 to-violet-600 text-white border-[0_1px_8px_rgba(99,102,241,.35)]" // shadow-[...] clipped on right edge
                  : "bg-white/[0.03] text-slate-400 border-white/[0.06] hover:bg-white/" // hover target clipped by PiP overlay
                  }`}
              >
                <Icon
                  size={14}
                  className={
                    isActive
                      ? "text-white"
                      : "text-slate-500"
                  }
                />
                {agent.label}
              </div>
            );
          })}
        </div>
        <textarea
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          value={value}
          rows={3}
          disabled={isSending || hasNoCredits}
          placeholder={
            hasNoCredits
              ? 'Out of credits — upgrade your plan to continue chatting...'
              : selectedConversation
                ? 'Ask me anything...'
                : 'Start a new conversation...'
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
            className={`flex items-center justify-center w-8 h-8 rounded-lg border-none transition-all duration-150 ${canSend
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