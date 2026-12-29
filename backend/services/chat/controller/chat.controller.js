import Conversation from "../model/conversation.model.js";
import Message from "../model/message.model.js";

export const createConversation = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"];

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: User ID missing"
            });
        }

        const conversation = await Conversation.create({
            userId
        });

        return res.status(201).json({
            success: true,
            message: "Conversation created successfully",
            conversation
        });

    } catch (error) {
        console.error("Create conversation error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


export const getConversations = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"];

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        const conversations = await Conversation.find({
            userId
        }).sort({
            updatedAt: -1,
            _id: -1
        });

        return res.status(200).json({
            success: true,
            count: conversations.length,
            conversations
        });

    } catch (error) {
        console.error("Get conversations error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const updateConversation = async (req, res) => {
    try {
        const { id, conversationId, title } = req.body;
        const targetId = id || conversationId;
        const trimmedTitle = typeof title === "string" ? title.trim() : "";

        if (!targetId || !trimmedTitle) {
            return res.status(400).json({
                success: false,
                message: "Conversation ID and title are required"
            });
        }

        const conversation = await Conversation.findByIdAndUpdate(
            targetId,
            {
                $set: {
                    title: trimmedTitle
                }
            },
            { new: true }
        );

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Conversation title updated",
            conversation
        });

    } catch (error) {
        console.error("Update conversation error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

export const saveMessage = async (req, res) => {
    try {
        const { conversationId, role, content, images, artifacts } = req.body;

        const message = await Message.create({
            conversationId,
            content,
            role,
            images,
            artifacts
        })

        return res.status(200).json({ message })
    } catch (error) {
        return res.status(500).json(`save message error - ${error}`)
    }
}


export const getMessages = async (req, res) => {
    try {
        const { conversationId } = req.params;

        if (!conversationId) {
            return res.status(200).json({ messages: [] });
        }

        const messages = await Message.find({
            conversationId,
        }).sort({ createdAt: 1 });

        return res.status(200).json({ messages });
    } catch (error) {
        return res.status(500).json(`get messages error - ${error}`);
    }
}
