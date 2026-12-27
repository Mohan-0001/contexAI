import redis from "../../../shared/redis/redis.js";
import { getMessages } from "../utils/getMessages.js";

export const getMemory = async (conversationId) => {
    try {
        const key = `messages-${conversationId}`;

        const cached = await redis.get(key);

        if (cached) {
            return JSON.parse(cached);
        }

        const result = await getMessages(conversationId);

        const messages = result.messages;

        await redis.set(
            key,
            JSON.stringify(messages),
            "EX",
            24 * 60 * 60
        );

        return messages;

    } catch (error) {
        console.error("GET MEMORY ERROR:", error);
        throw error;
    }
};