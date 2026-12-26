import { getModel } from "../config/models"

export const chatAgent = async(state) => {
    const chatAgent = getModel("chat");
    const response = await chatAgent.invoke(state)
}