import 'dotenv/config'
import express from 'express';
import { connectDb } from './config/db.js';

const port = process.env.PORT || 3000;

const app = express();

app.get("/", (req, res) => {
    res.status(200).json({ message: "Successfull request to the Auth server" })
})

app.listen(port, async () => {
    console.log(`Auth Server is running on PORT:${port}`);

    await connectDb();
})