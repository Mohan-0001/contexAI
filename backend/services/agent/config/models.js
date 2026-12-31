import { ChatGroq } from "@langchain/groq"
import { ChatGoogleGenerativeAI } from "@langchain/google-genai"


const groq = new ChatGroq({
    model: "openai/gpt-oss-120b",
    temperature: 0.3,
    maxTokens: undefined,
    maxRetries: 2,
})

const gemini = new ChatGoogleGenerativeAI({
    model: "gemini-helium",
    temperature: 0,
    maxOutputTokens: 65536,
    maxRetries: 2,
})

import { ChatOpenRouter } from "@langchain/openrouter";

const openRouter = new ChatOpenRouter({
  model: "deepseek/deepseek-chat-v3-0324",
  temperature: 0,
  maxTokens: 8192
});

export const getModel = (agent) => {
    switch (agent) {
        case "coding":
            return gemini

        case "pdf":
            return gemini

        case "ppt":
            return gemini
        default:
            return groq
    }
}