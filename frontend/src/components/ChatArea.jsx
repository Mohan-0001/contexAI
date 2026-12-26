import { useEffect, useState } from 'react'
import Navbar from './Navbar'
import MessageList from './MessageList'
import ChatInput from './ChatInput'
import { useDispatch, useSelector } from 'react-redux'
import getMessages from '../features/getMessages'
import { setMessages } from '../redux/messageSlice'

export default function ChatArea() {
  const { selectedConversation } = useSelector((state) => state.conversation)
  const dispatch = useDispatch()
  const [prompt, setPrompt] = useState('')

  useEffect(() => {
    let isMounted = true
    dispatch(setMessages([]))

    const getMesg = async () => {
      if (!selectedConversation?._id) {
        return
      }

      const data = await getMessages(selectedConversation._id)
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