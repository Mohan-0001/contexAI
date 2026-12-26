import { useEffect } from 'react'
import Navbar from './Navbar'
import MessageList from './MessageList'
import ChatInput from './ChatInput'
import { useDispatch, useSelector } from 'react-redux'
import getMessages from '../features/getMessages'
import { setMessages } from '../redux/messageSlice'

export default function ChatArea() {
  const { selectedConversation } = useSelector(state => state.conversation)
  const dispatch = useDispatch()

  useEffect(() => {
    const getMesg = async () => {
      if (selectedConversation?._id) {
        const {data } = await getMessages(selectedConversation?._id);
        dispatch(setMessages(data));
      }
    }
    getMesg();

  }, [selectedConversation])
  return (
    <div className='flex-1 flex flex-col'>
      <Navbar />
      <MessageList />
      <ChatInput />
    </div>
  )
}