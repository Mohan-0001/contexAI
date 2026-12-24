import 'dotenv/config'
import express from 'express';
import { connectDb } from './config/db.js';
import router from './routes/chat.route.js';

const port = process.env.PORT || 3000;

const app = express();

app.use(express.json())

app.get("/", (req, res) => {
    res.status(200).json({ message: "Successfull request to the Chat server" })
})

app.use("/", router)

app.listen(port, async () => {
    console.log(`Chat Server is running on PORT:${port}`);

    await connectDb();
})