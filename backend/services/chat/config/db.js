
import mongoose from 'mongoose';

const MONGODBURL = process.env.MONGODB_URL;

if (!MONGODBURL) {
    throw new Error('MONGODB_URL is missing from environment variables');
}

async function connectDb() {
    try {
        await mongoose.connect(MONGODBURL, {
            maxPoolSize: 20,
            minPoolSize: 5,
            waitQueueTimeoutMS: 5000,
            serverSelectionTimeoutMS: 5000,
        });

        console.log('MongoDB connected successfully');

        return mongoose.connection;
    } catch (error) {
        console.error('MongoDB connection failed!');
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);

        throw error;
    }
}

export { connectDb };
