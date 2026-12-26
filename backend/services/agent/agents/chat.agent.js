import { getModel } from "../config/models.js";

export const chatAgent = async (state) => {
    const model = getModel("chat");

    const systemPrompt = `
        You are ContexAI, an intelligent AI assistant.
        Provide accurate, helpful, and clear responses to the user's queries.
    `;

    const response = await model.invoke([
        {
            role: "system",
            content: systemPrompt
        },
        {
            role: "human",
            content: state.prompt
        }
    ]);

    return {
        ...state,
        aiResponse: response.content
    };
};
