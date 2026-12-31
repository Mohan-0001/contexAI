
import React, { useState, useEffect } from 'react'
import {
    Coins,
    LogIn,
    LogOut,
    MessageSquare,
    PanelLeftIcon,
    PanelRight,
    PenSquare,
    Plus,
    User
} from 'lucide-react'

import { getConversations } from '../features/getConversation'
import { useDispatch, useSelector } from 'react-redux'
import { createConversation } from '../features/createConversation'
import {
    setConversation,
    addConversation,
    setSelectedConversation,
    clearConversations
} from '../redux/conversationSlice'
import { clearMessages } from '../redux/messageSlice'
import { logout } from '../features/logOut'
import { setUserData } from '../redux/userSlice'

function SideBar({ onLoginClick, onBillingClick }) {
    const [collapse, setCollapse] = useState(false)
    const [imageError, setImageError] = useState(false)

    const dispatch = useDispatch()

    const { conversations, selectedConversation } = useSelector(
        (state) => state.conversation
    )

    const { userData } = useSelector((state) => state.user)

    const conversationList = Array.isArray(conversations)
        ? conversations
        : []

    useEffect(() => {
        let isMounted = true

        if (!userData) {
            dispatch(clearConversations())
            dispatch(clearMessages())
            return
        }

        const getConv = async () => {
            try {
                const data = await getConversations()

                if (!isMounted) return

                const list = Array.isArray(data)
                    ? data
                    : data?.conversations ?? []

                dispatch(setConversation(list))
            } catch (err) {
                console.error('Failed to load conversations:', err)
            }
        }

        getConv()

        return () => {
            isMounted = false
        }
    }, [userData, dispatch])

    const handleCreateConversation = async () => {
        try {
            const data = await createConversation()

            const created = data?.conversation ?? (data?._id ? data : null)

            if (data?.success === false || !created?._id) return

            dispatch(addConversation(created))
            dispatch(setSelectedConversation(created))
        } catch (err) {
            console.error('Failed to create conversation:', err)
        }
    }

    const handleLogOut = async () => {
        try {
            await logout()
            dispatch(clearConversations())
            dispatch(clearMessages())
            dispatch(setUserData(null))
        } catch (error) {
            console.log(error)
        }
    }

    // Collapsed Sidebar
    if (collapse) {
        return (
            <aside className="
                hidden lg:flex flex-col items-center
                w-[60px] h-screen shrink-0
                bg-[#0d0f14]
                border-r border-white/[0.06]
                py-4
            ">

                {/* Expand */}
                <button
                    onClick={() => setCollapse(false)}
                    title="Expand Sidebar"
                    className="
                        flex items-center justify-center
                        w-9 h-9 rounded-xl mb-4
                        text-slate-500
                        hover:text-slate-100
                        hover:bg-white/[0.06]
                        transition-all duration-200
                        cursor-pointer
                    "
                >
                    <PanelRight size={18} />
                </button>

                {/* New Chat */}
                <button
                    onClick={handleCreateConversation}
                    title="New Chat"
                    className="
                        flex items-center justify-center
                        w-9 h-9 rounded-xl mb-5
                        bg-indigo-500/15
                        text-indigo-400
                        hover:bg-indigo-500/25
                        hover:text-indigo-300
                        transition-all duration-200
                        cursor-pointer
                    "
                >
                    <Plus size={19} />
                </button>

                {/* Conversations */}
                <div className="
                    flex-1 w-full
                    flex flex-col items-center gap-2
                    overflow-y-auto
                    [scrollbar-width:none]
                    [&::-webkit-scrollbar]:hidden
                ">
                    {conversationList.map((conv, i) => {
                        const isActive =
                            selectedConversation?._id === conv?._id

                        return (
                            <button
                                key={conv?._id ?? i}
                                onClick={() =>
                                    dispatch(setSelectedConversation(conv))
                                }
                                title={conv?.title || 'New Chat'}
                                className={`
                                    flex items-center justify-center
                                    w-9 h-9 shrink-0 rounded-xl
                                    border transition-all duration-200
                                    cursor-pointer
                                    ${
                                        isActive
                                            ? 'bg-indigo-500/15 border-indigo-500/25 text-indigo-400 shadow-[0_0_12px_rgba(99,102,241,0.08)]'
                                            : 'bg-transparent border-transparent text-slate-500 hover:bg-white/[0.05] hover:text-slate-200'
                                    }
                                `}
                            >
                                <MessageSquare size={16} />
                            </button>
                        )
                    })}
                </div>

                {/* User Actions */}
                <div className="
                    w-full pt-3 mt-3
                    border-t border-white/[0.06]
                    flex flex-col items-center gap-2
                ">

                    {/* Avatar */}
                    <div
                        title={userData?.name || 'User'}
                        className="
                            flex items-center justify-center
                            w-9 h-9 rounded-full overflow-hidden
                            bg-white/[0.06]
                            border border-white/[0.08]
                            text-slate-400
                        "
                    >
                        {userData?.avatar && !imageError ? (
                            <img
                                src={userData.avatar}
                                alt={userData?.name || 'User'}
                                className="w-full h-full object-cover"
                                onError={() => setImageError(true)}
                            />
                        ) : (
                            <User size={17} />
                        )}
                    </div>

                    {/* Credits */}
                    {userData && (
                        <button
                            type="button"
                            title={`Credits (${userData?.credits ?? 0})`}
                            onClick={onBillingClick}
                            className="
                                flex items-center justify-center
                                w-9 h-9 rounded-xl
                                text-yellow-500
                                hover:bg-yellow-500/10
                                hover:text-yellow-400
                                transition-all duration-200
                                cursor-pointer
                            "
                        >
                            <Coins size={17} />
                        </button>
                    )}

                    {/* Login / Logout */}
                    {userData ? (
                        <button
                            type="button"
                            title="Logout"
                            onClick={handleLogOut}
                            className="
                                flex items-center justify-center
                                w-9 h-9 rounded-xl
                                text-slate-500
                                hover:text-red-400
                                hover:bg-red-500/10
                                transition-all duration-200
                                cursor-pointer
                            "
                        >
                            <LogOut size={17} />
                        </button>
                    ) : (
                        <button
                            type="button"
                            title="Login"
                            onClick={onLoginClick}
                            className="
                                flex items-center justify-center
                                w-9 h-9 rounded-xl
                                text-indigo-400
                                bg-indigo-500/10
                                hover:bg-indigo-500/20
                                transition-all duration-200
                                cursor-pointer
                            "
                        >
                            <LogIn size={17} />
                        </button>
                    )}
                </div>
            </aside>
        )
    }

    // Expanded Sidebar
    return (
        <aside className="
            fixed lg:static inset-y-0 left-0 z-50
            w-[270px] h-screen shrink-0
            bg-[#0d0f14]
            border-r border-white/[0.06]
        ">
            <div className="flex flex-col h-full">

                {/* Header */}
                <div className="
                    flex items-center gap-2.5
                    px-4 py-4
                    border-b border-white/[0.06]
                ">
                    <button
                        onClick={() => setCollapse(true)}
                        title="Collapse Sidebar"
                        className="
                            hidden lg:flex items-center justify-center
                            w-8 h-8 rounded-lg
                            text-slate-500
                            hover:text-slate-200
                            hover:bg-white/[0.05]
                            transition-all duration-200
                            cursor-pointer
                        "
                    >
                        <PanelLeftIcon size={17} />
                    </button>

                    <span className="
                        flex-1 text-[16px]
                        font-semibold tracking-tight
                        text-slate-100
                    ">
                        CortexAI
                    </span>

                    <span className="
                        text-[10px] font-medium uppercase tracking-wide
                        text-indigo-400
                        bg-indigo-500/10
                        border border-indigo-500/20
                        px-2 py-0.5 rounded-full
                    ">
                        {userData?.plan || 'Free'}
                    </span>

                    <button
                        onClick={handleCreateConversation}
                        title="New Conversation"
                        className="
                            flex items-center justify-center
                            w-8 h-8 rounded-lg
                            text-slate-500
                            hover:text-slate-200
                            hover:bg-white/[0.05]
                            transition-all duration-200
                            cursor-pointer
                        "
                    >
                        <PenSquare size={15} />
                    </button>
                </div>

                {/* New Chat */}
                <div className="px-4 pt-4 pb-2">
                    <button
                        onClick={handleCreateConversation}
                        className="
                            w-full flex items-center justify-center gap-2
                            py-2.5 rounded-xl
                            text-sm font-medium text-white
                            bg-gradient-to-br from-indigo-500 to-violet-700
                            hover:brightness-110
                            active:scale-[0.98]
                            transition-all duration-200
                            cursor-pointer
                        "
                    >
                        <Plus size={16} />
                        New Chat
                    </button>
                </div>

                {/* Conversation Heading */}
                <div className="
                    px-5 pt-4 pb-2
                    text-[10px] font-semibold
                    uppercase tracking-[0.15em]
                    text-slate-600
                ">
                    {conversationList.length === 0
                        ? 'No Recent Conversations'
                        : 'Recents'}
                </div>

                {/* Conversation List */}
                <div className="
                    flex-1 overflow-y-auto
                    px-2.5 pb-2
                    [scrollbar-width:none]
                    [&::-webkit-scrollbar]:hidden
                ">
                    {conversationList.map((conv, i) => {
                        const isActive =
                            selectedConversation?._id === conv?._id

                        return (
                            <button
                                key={conv?._id ?? i}
                                onClick={() =>
                                    dispatch(setSelectedConversation(conv))
                                }
                                className={`
                                    w-full flex items-center gap-2.5
                                    mb-1 px-3 py-2.5
                                    rounded-xl border
                                    text-left
                                    transition-all duration-200
                                    cursor-pointer
                                    ${
                                        isActive
                                            ? 'bg-indigo-500/10 border-indigo-500/20'
                                            : 'bg-transparent border-transparent hover:bg-white/[0.04]'
                                    }
                                `}
                            >
                                <div className={`
                                    flex items-center justify-center
                                    w-7 h-7 shrink-0 rounded-lg
                                    transition-colors duration-200
                                    ${
                                        isActive
                                            ? 'bg-indigo-500/15 text-indigo-400'
                                            : 'bg-white/[0.05] text-slate-500'
                                    }
                                `}>
                                    <MessageSquare size={14} />
                                </div>

                                <span className={`
                                    flex-1 min-w-0
                                    text-[13px] font-medium truncate
                                    ${
                                        isActive
                                            ? 'text-slate-100'
                                            : 'text-slate-400'
                                    }
                                `}>
                                    {conv?.title || 'New Chat'}
                                </span>
                            </button>
                        )
                    })}
                </div>

                {/* User Footer */}
                <div className="mx-2.5 h-px bg-white/[0.06]" />

                <div className="px-3 py-3">
                    {userData ? (
                        <div className="
                            flex items-center gap-2.5
                            px-2.5 py-2.5 rounded-xl
                            hover:bg-white/[0.04]
                            transition-colors duration-200
                        ">

                            {/* Avatar */}
                            <div className="
                                relative flex items-center justify-center
                                w-9 h-9 shrink-0
                                rounded-full overflow-hidden
                                bg-white/[0.06]
                                border border-white/[0.08]
                            ">
                                {userData?.avatar && !imageError ? (
                                    <img
                                        src={userData.avatar}
                                        alt={userData?.name || 'User'}
                                        className="w-full h-full object-cover"
                                        onError={() => setImageError(true)}
                                    />
                                ) : (
                                    <User size={16} className="text-slate-400" />
                                )}
                            </div>

                            {/* User Info */}
                            <div className="flex-1 min-w-0">
                                <p className="
                                    text-[13px] font-semibold
                                    text-slate-100 truncate
                                ">
                                    {userData?.name || 'user'}
                                </p>

                                <p className={`
                                    text-[11px] mt-0.5 capitalize
                                    ${(userData?.credits ?? 0) <= 0 ? 'text-amber-400' : 'text-slate-500'}
                                `}>
                                    {userData?.plan || 'free'} Plan · {userData?.credits ?? 0} credits
                                </p>
                            </div>

                            {/* User Actions */}
                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    aria-label="Credits"
                                    title="Credits & Plans"
                                    onClick={onBillingClick}
                                    className="
                                        flex items-center justify-center
                                        w-8 h-8 rounded-lg
                                        text-yellow-500
                                        hover:text-yellow-400
                                        hover:bg-yellow-500/10
                                        transition-all duration-200
                                        cursor-pointer
                                    "
                                >
                                    <Coins size={16} />
                                </button>

                                <button
                                    type="button"
                                    aria-label="Logout"
                                    onClick={handleLogOut}
                                    className="
                                        flex items-center justify-center
                                        w-8 h-8 rounded-lg
                                        text-slate-500
                                        hover:text-red-400
                                        hover:bg-red-500/10
                                        transition-all duration-200
                                        cursor-pointer
                                    "
                                >
                                    <LogOut size={16} />
                                </button>
                            </div>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={onLoginClick}
                            className="
                                w-full px-3 py-2.5 rounded-xl
                                text-sm font-medium text-slate-200
                                bg-white/[0.05]
                                border border-white/[0.06]
                                hover:bg-indigo-500/15
                                hover:border-indigo-500/30
                                hover:text-white
                                transition-colors duration-200
                                cursor-pointer
                            "
                        >
                            Login
                        </button>
                    )}
                </div>
            </div>
        </aside>
    )
}

export default SideBar
