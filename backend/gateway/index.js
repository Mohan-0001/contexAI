import express from 'express';
import dotenv from 'dotenv'
dotenv.config();

const port = process.env.PORT || 3000;

const app = express();

app.get("/", (req, res) => {
    res.status(200).json({message: "Successfull"})
})

app.listen(port,() => {
    console.log(`Gateway Server is running on PORT:${port}`)
})