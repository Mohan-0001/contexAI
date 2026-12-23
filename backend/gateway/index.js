import express from 'express';
import dotenv from 'dotenv'
import proxy from 'express-http-proxy';
import cookieParser from 'cookie-parser';
import cors from 'cors'
dotenv.config();

const port = process.env.PORT || 3000;

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}))

app.use(cookieParser());

app.get("/", (req, res) => {
    res.status(200).json({message: "Successfull"})
})

app.use("/auth", proxy( process.env.AUTH_SERVICE));

app.listen(port,() => {
    console.log(`Gateway Server is running on PORT:${port}`)
})