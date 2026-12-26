import { MessageSquare, MessagesSquare } from 'lucide-react'
import { useSelector } from 'react-redux'

export default function Navbar() {
  const { selectedConversation } = useSelector(
    state => state.conversation
  )

  const { messages } = useSelector(
    state => state.message
  )

  const messageCount = messages?.length || 0

  return (
    <>
    {selectedConversation && (
    <div className="h-14 w-full shrink-0 flex items-center justify-between px-5 border-b border-white/[0.06] bg-[#0d0f14]">

      {/* Left: Conversation Info */}
      <div className="flex items-center gap-3 min-w-0">

        <div className="h-8 w-8 shrink-0 flex items-center justify-center rounded-lg bg-violet-500/10 border border-violet-500/20">
          <MessageSquare
            size={16}
            className="text-violet-400"
          />
        </div>

        <div className="min-w-0 flex flex-col">
          <h2 className="text-sm font-semibold text-slate-200 truncate">
            {selectedConversation?.title || "New Chat"}
          </h2>

          <p className="text-[11px] text-slate-500">
            Your AI workspace
          </p>
        </div>
      </div>

      {/* Right: Message Count */}
      <div className="flex items-center gap-2 shrink-0">

        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06]">
          <MessagesSquare
            size={13}
            className="text-slate-500"
          />

          <span className="text-xs font-medium text-slate-400 tabular-nums">
            {messageCount} {messageCount === 1 ? "message" : "messages"}
          </span>
        </div>

      </div>
    </div>
    )}
    </>
  )
}
