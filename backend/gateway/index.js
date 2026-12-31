import 'dotenv/config'
import express from 'express';
import proxy from 'express-http-proxy';
import cookieParser from 'cookie-parser';
import cors from 'cors'
import { getCurrentUser } from './controller/user.controller.js';
import protect from './middleware/auth.middleware.js';
import { proxyWithHeader } from './utils/proxyWithHeader.js';
import morgan from 'morgan';

const port = process.env.PORT || 3000;

const app = express();

app.use(morgan("dev"))

app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}))

app.use(cookieParser());

app.get("/", (req, res) => {
    res.status(200).json({message: "Successfull"})
})

app.use("/api/auth", proxy( process.env.AUTH_SERVICE));

app.use("/api/chat", protect,  proxyWithHeader(process.env.CHAT_SERVICE))

app.use("/api/billing", protect, proxyWithHeader(process.env.BILLING_SERVICE));

app.use("/api/agent", protect, proxyWithHeader(process.env.AGENT_SERVICE))

app.get("/api/me", protect, getCurrentUser)

app.listen(port,() => {
    console.log(`Gateway Server is running on PORT:${port}`)
})