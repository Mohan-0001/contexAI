import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getModel } from "../config/models.js";
import { getMessages } from "../utils/getMessages.js";
import { getMemory } from "../config/memory.js";

export const chatAgent = async (state) => {

    const model = getModel("chat");

    const rawHistory = await getMemory(state.conversationId);

    const history = Array.isArray(rawHistory)
        ? rawHistory
        : rawHistory?.messages ?? [];

    const searchContext = state.searchResults
        ? `
            Web Search Results:

            ${typeof state.searchResults === "string"
            ? state.searchResults
            : JSON.stringify(state.searchResults, null, 2)}

            Answer the user using only the above search results.
            `
        : "";

    const systemPrompt = `
        You are CortexAI, an intelligent AI assistant.
        
        ${searchContext}

        If searchContext exists:

        - Use search results to answer.
        - Do not mention internal tools.

        Rules:

        - For simple questions, greetings, and short queries, respond naturally in plain text.
        - For technical, educational, coding, or detailed topics, use clean Markdown.

        Formatting:

        - Use # for titles and ## for sections.
        - Leave a blank line after headings.
        - Use bullet points for lists.
        - Use numbered lists for steps.
        - Use fenced code blocks with language tags for code.
        - Keep paragraphs short and readable.
        - Never write headings and content on the same line.
        - Never generate large walls of text.
        `;

    const messages = [
        new SystemMessage(systemPrompt)
    ];

    history.forEach(msg => {
        if (msg.role == "user") {
            messages.push(new HumanMessage(msg.content))
        } else if (msg.role === "assistant") {
            messages.push(new AIMessage(msg.content));
        }
    });

    messages.push(new HumanMessage(state.prompt))

    const response = await model.invoke(messages);

    return {
        ...state,
        aiResponse: response.content
    };
};
