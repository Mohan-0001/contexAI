import { createSlice } from "@reduxjs/toolkit";

const conversationSlice = createSlice({
    name: "conversation",
    initialState: {
        conversations: [],
        selectedConversation: null,
        skipFetchConversationId: null
    },
    reducers: {
        setConversation: (state, action) => {
            state.conversations = Array.isArray(action.payload) ? action.payload : [];
        },

        addConversation: (state, action) => {
            const newConv = action.payload;
            if (!newConv?._id) return;
            const exists = state.conversations.some((conv) => conv._id === newConv._id);
            if (!exists) {
                state.conversations.unshift(newConv);
            }
        },

        setSelectedConversation: (state, action) => {
            state.selectedConversation = action.payload;
        },

        setConversationTitle: (state, action) => {
            const { conversationId, title } = action.payload || {};
            if (!conversationId || !title) return;

            state.conversations = state.conversations.map((conv) =>
                conv._id === conversationId ? { ...conv, title } : conv
            );

            if (state.selectedConversation?._id === conversationId) {
                state.selectedConversation = {
                    ...state.selectedConversation,
                    title
                };
            }
        },

        setSkipFetchConversationId: (state, action) => {
            state.skipFetchConversationId = action.payload;
        },

        clearConversations: (state) => {
            state.conversations = [];
            state.selectedConversation = null;
            state.skipFetchConversationId = null;
        }
    }
});

export const {
    setConversation,
    addConversation,
    setSelectedConversation,
    setConversationTitle,
    setSkipFetchConversationId,
    clearConversations
} = conversationSlice.actions;

export default conversationSlice.reducer;