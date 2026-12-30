import axios from "axios";
import { graph } from "../graph/graph.js";
import { addMessages } from "../utils/addMessages.js";
import redis from "../../../shared/redis/redis.js"

export const agent = async (req, res) => {
    try {
        const { prompt, conversationId, agent } = req.body;

        await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
            conversationId, role: "user", content: prompt
        });

        const result = await graph.invoke({
            prompt, conversationId, agent
        })

        const response = result.aiResponse 
        
        await addMessages(conversationId, "user", prompt);

        await addMessages(conversationId, "assistant", response);

        await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
            conversationId, role: "assistant", content: response, images: result.images, artifacts: result.artifacts
        });

        return res.status(200).json({
            answer: response,
            images: result.images,
            artifacts: result.artifacts || []
        });
    } catch (error) {
        console.error("AGENT EXECUTION ERROR:", error);

        return res.status(500).json({
            success: false,
            message: `Agent execution failed - ${error}`
        });
    }

}