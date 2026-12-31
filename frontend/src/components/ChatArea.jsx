import { useEffect, useRef, useState } from 'react'
import Navbar from './Navbar'
import MessageList from './MessageList'
import ChatInput from './ChatInput'
import { useDispatch, useSelector } from 'react-redux'
import getMessages from '../features/getMessages'
import { setMessages, clearMessages, setArtifacts } from '../redux/messageSlice'
import { setSkipFetchConversationId } from '../redux/conversationSlice'

export default function ChatArea({ onLoginClick, onBillingClick }) {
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
      dispatch(setArtifacts([]))
      return
    }

    if (currentId === skipFetchIdRef.current) {
      skipFetchIdRef.current = null
      dispatch(setSkipFetchConversationId(null))
      return
    }

    dispatch(clearMessages())
    dispatch(setArtifacts([]))

    const getMesg = async () => {
      const data = await getMessages(currentId)
      if (!isMounted) return
      const messagesList = Array.isArray(data) ? data : []
      dispatch(setMessages(messagesList))
      const latestArtifactMessage = [...messagesList]
        .reverse()
        .find((msg) => Array.isArray(msg?.artifacts) && msg.artifacts.length > 0)
      dispatch(setArtifacts(latestArtifactMessage ? latestArtifactMessage.artifacts : []))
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
      <ChatInput
        value={prompt}
        setValue={setPrompt}
        onLoginClick={onLoginClick}
        onBillingClick={onBillingClick}
      />
    </div>
  )
}