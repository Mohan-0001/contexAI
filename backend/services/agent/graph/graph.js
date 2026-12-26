import { END, START, StateGraph } from "@langchain/langgraph";
import { AgentState } from "./state.js";
import { router } from "./router.agent.js";
import { chatAgent } from "../agents/chat.agent.js";
import { codingAgent } from "../agents/coding.agent.js";
import { pdfAgent } from "../agents/pdf.agent.js";
import { pptAgent } from "../agents/ppt.agent.js";
import { searchAgent } from "../agents/search.agent.js";
import { visionAgent } from "../agents/vision.agent.js";

const workflow = new StateGraph(AgentState);

workflow.addNode("router", router)
workflow.addNode("chat", chatAgent)
workflow.addNode("coding", codingAgent)
workflow.addNode("pdf", pdfAgent)
workflow.addNode("ppt", pptAgent)
workflow.addNode("search", searchAgent)
workflow.addNode("vision", visionAgent)

workflow.addEdge(START, "router")
workflow.addConditionalEdges("router", (state) => {
    switch (state.agent) {
        case "chat":
            return "chat"
        
        case "coding":
            return "coding"
        
        case "pdf":
            return "pdf"

        case "ppt":
            return "ppt"

        case "search":
            return "search"

        case "vision":
            return "vision"
    
        default:
            return "chat";
    }
}, {
    chat: "chat",
    coding : "coding",
    pdf : "pdf",
    ppt: "ppt",
    search: "search",
    vision: "vision"
 } );

workflow.addEdge("search", "chat");
workflow.addEdge("chat", END);
workflow.addEdge("coding", END);
workflow.addEdge("pdf", END);
workflow.addEdge("ppt", END);
workflow.addEdge("vision", END);

export const graph = workflow.compile();