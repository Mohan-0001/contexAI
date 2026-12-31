import axios from "axios";
import { graph } from "../graph/graph.js";
import { addMessages } from "../utils/addMessages.js";
import redis from "../../../shared/redis/redis.js"

const AGENT_CREDIT_COST = {
    chat: 1,
    search: 5,
    coding: 10,
    pdf: 10,
    ppt: 10,
    vision: 10,
};

export const agent = async (req, res) => {
    try {
        const { prompt, conversationId, agent } = req.body;
        const userId = req.headers["x-user-id"];
        const sessionId = req.headers["x-session-id"];
        const requestedAgent = (agent || "auto").toLowerCase();

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized. Missing user context.",
            });
        }

        let currentUser;
        try {
            const { data } = await axios.get(
                `${process.env.AUTH_SERVICE}/user/${userId}`
            );
            currentUser = data;
        } catch (authErr) {
            if (authErr?.response?.status === 404) {
                return res.status(401).json({
                    success: false,
                    message: "User session not found. Please log out and log in again.",
                });
            }
            throw authErr;
        }

        const availableCredits = currentUser?.credits ?? 0;
        const minRequired =
            requestedAgent === "auto"
                ? 1
                : (AGENT_CREDIT_COST[requestedAgent] ?? 10);

        if (availableCredits < minRequired) {
            return res.status(403).json({
                success: false,
                code: "INSUFFICIENT_CREDITS",
                message: "Insufficient credits. Please upgrade your plan to continue.",
                credits: availableCredits,
                requiredCredits: minRequired,
            });
        }

        await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
            conversationId, role: "user", content: prompt
        });

        const result = await graph.invoke({
            prompt, conversationId, agent: requestedAgent
        })

        const response = result.aiResponse 
        
        await addMessages(conversationId, "user", prompt);

        await addMessages(conversationId, "assistant", response);

        await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
            conversationId, role: "assistant", content: response, images: result.images, artifacts: result.artifacts
        });

        const resolvedAgent = (result.agent || requestedAgent).toLowerCase();
        const creditCost = AGENT_CREDIT_COST[resolvedAgent] ?? 10;

        const { data: deductData } = await axios.post(
            `${process.env.AUTH_SERVICE}/deduct-credits`,
            {
                userId,
                amount: creditCost,
                sessionId,
            }
        );

        return res.status(200).json({
            answer: response,
            images: result.images,
            artifacts: result.artifacts || [],
            creditCost,
            agentUsed: resolvedAgent,
            credits: deductData?.user?.credits ?? Math.max(0, availableCredits - creditCost),
            totalCredits: deductData?.user?.totalCredits ?? currentUser?.totalCredits,
            user: deductData?.user || null,
        });
    } catch (error) {
        console.error("AGENT EXECUTION ERROR:", error);

        return res.status(500).json({
            success: false,
            message: `Agent execution failed - ${error}`
        });
    }

}