import express from 'express'
import { createConversation, getConversations, getMessages, saveMessage, updateConversation } from '../controller/chat.controller.js';

const router = express.Router();

router.get("/create-conversation", createConversation);
router.get("/get-conversation", getConversations);
router.get("/update-conversation", updateConversation)
router.post("/save-message", saveMessage);
router.post("/get-messages/:conversationId", getMessages);

export default router;