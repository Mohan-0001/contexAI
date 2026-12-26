import api from "../../utils/axios"

const getMessages = async (conversationId) => {
    try {
        const { data } = await api.get(`/api/chat/get-messages/${conversationId}`);
        return Array.isArray(data) ? data : (data?.messages ?? []);
    } catch (error) {
        console.log(error);
        return [];
    }
}

export default getMessages