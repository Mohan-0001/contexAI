import 'dotenv/config'
import express from 'express';
import { connectDb } from './config/db.js';
import { router } from './graph/router.agent.js';

const port = process.env.PORT || 3000;

const app = express();

app.use(express.json())

app.use("/", router)

app.get("/", (req, res) => {
    res.status(200).json({ message: "Successfull request to the Chat server" })
})



app.listen(port, async () => {
    console.log(`Chat Server is running on PORT:${port}`);

    await connectDb();
})