import axios from "axios";
import { graph } from "../graph/graph.js";
import { addMessages } from "../utils/addMessages.js";
import redis from "../../../shared/redis/redis.js"

export const agent = async (req, res) => {
    try {
        const { prompt, conversationId } = req.body;

        await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
            conversationId, role: "user", content: prompt
        });

        const result = await graph.invoke({
            prompt, conversationId
        })

        const response = result.aiResponse 
        
        await addMessages(conversationId, "user", prompt);

        await addMessages(conversationId, "assistant", response);

        await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
            conversationId, role: "assistant", content: response
        });

        return res.status(200).json(response);
    } catch (error) {

    return res.status(500).json({
        success: false,
        message: `Agent execution failed - ${error}`
    });
}

}