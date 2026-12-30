import redis from "../../../shared/redis/redis.js";

export const addMessages = async (conversationId, role, content) => {
    try {
        const key = `messages-${conversationId}`;

        const rawMessages = await redis.get(key);

        let messages = [];

        if (rawMessages) {
            const parsed = typeof rawMessages === "string" ? JSON.parse(rawMessages) : rawMessages;

            if (!Array.isArray(parsed)) {
                messages = parsed.messages;
            }
            else {
                messages = parsed;
            }
        }

        messages.push({ role, content });

        if (messages.length > 20) {
            messages.shift();
        }

        await redis.set(key, messages);
    } catch (error) {
        console.error("ADD MESSAGES ERROR:", error);
        throw error;
    }
};