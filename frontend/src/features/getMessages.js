import api from "../../utils/axios"

const getMessages = async(conversationId) => {
    try {
        const {data} = api.get(`/api/chat/get-messages/:${conversationId}`);
        return data;
    } catch (error) {
        console.log(error);
        return []
    }
}

export default getMessages