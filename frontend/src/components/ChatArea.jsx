import { useEffect, useRef, useState } from 'react'
import Navbar from './Navbar'
import MessageList from './MessageList'
import ChatInput from './ChatInput'
import { useDispatch, useSelector } from 'react-redux'
import getMessages from '../features/getMessages'
import { setMessages, clearMessages } from '../redux/messageSlice'
import { setSkipFetchConversationId } from '../redux/conversationSlice'

export default function ChatArea() {
  const { selectedConversation, skipFetchConversationId } = useSelector(
    (state) => state.conversation
  )
  const dispatch = useDispatch()
  const [prompt, setPrompt] = useState('')
  const skipFetchIdRef = useRef(skipFetchConversationId)
  skipFetchIdRef.current = skipFetchConversationId

  useEffect(() => {
    let isMounted = true
    const currentId = selectedConversation?._id

    if (!currentId) {
      dispatch(clearMessages())
      return
    }

    if (currentId === skipFetchIdRef.current) {
      skipFetchIdRef.current = null
      dispatch(setSkipFetchConversationId(null))
      return
    }

    dispatch(clearMessages())

    const getMesg = async () => {
      const data = await getMessages(currentId)
      if (!isMounted) return
      dispatch(setMessages(Array.isArray(data) ? data : []))
    }

    getMesg()

    return () => {
      isMounted = false
    }
  }, [selectedConversation?._id, dispatch])

  return (
    <div className="flex-1 min-w-0 h-screen flex flex-col bg-[#0d0f14] overflow-hidden">
      <Navbar />
      <MessageList onSelectPrompt={setPrompt} />
      <ChatInput value={prompt} setValue={setPrompt} />
    </div>
  )
}