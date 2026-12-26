import { ChatGroq } from "@langchain/groq"
import { ChatGoogleGenerativeAI } from "@langchain/google-genai"


const groq = new ChatGroq({
    model: "openai/gpt-oss-120b",
    temperature: 0.3,
    maxTokens: undefined,
    maxRetries: 2,
})

const gemini = new ChatGoogleGenerativeAI({
    model: "gemini-4-hydrogen",
    temperature: 0,
    maxRetries: 2,
})

export const getModel = (agent) => {
    switch (agent) {
        case "coding":
            return gemini

        default:
            return groq
    }
}