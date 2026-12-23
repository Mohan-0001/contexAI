import 'dotenv/config'
import express from 'express';
import { connectDb } from './config/db.js';
import router from './routes/auth.route.js';

const port = process.env.PORT || 3000;

const app = express();

app.use(express.json())

app.get("/", (req, res) => {
    res.status(200).json({ message: "Successfull request to the Auth server" })
})

app.use("/", router)

app.listen(port, async () => {
    console.log(`Auth Server is running on PORT:${port}`);

    await connectDb();
})