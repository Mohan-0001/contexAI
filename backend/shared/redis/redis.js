import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();

redis
    .ping()
    .then(() => console.log("redis is connected"))
    .catch((err) => console.error("redis connection error:", err.message));

export default redis;