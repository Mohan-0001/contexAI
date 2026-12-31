import api from "../../utils/axios"

const sendMessage = async(payload) => {
    try {
        const {data} = await api.post("/api/agent/chat", payload)
        return data;
    } catch (error) {
        if (error?.response?.status === 403 && error?.response?.data?.code === "INSUFFICIENT_CREDITS") {
            return {
                insufficientCredits: true,
                ...error.response.data
            };
        }
        console.log(error)
        return null;
    }
}

export default sendMessage
