import 'dotenv/config'
import express from 'express';
import router from './routes/billing.route.js'
import { connectDb } from './config/db.js';

const port = process.env.PORT || 3000;

const app = express();

app.use(express.json())

app.use("/", router)

app.get("/", (req, res) => {
    res.status(200).json({message: "Successfull"})
})



app.listen(port, async () => {
    console.log(`Billing Service is running on PORT:${port}`);
    await connectDb();
})