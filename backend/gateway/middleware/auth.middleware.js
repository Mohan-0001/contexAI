import redis from "../../shared/redis/redis.js";

const protect = async(req, res, next) => {
    try {
        
        const sessionId = req.cookies?.session;
        if(!sessionId){
            return res.status(400).json({message: "Unauthorized. Please login again"})
        }

        const session = await redis.get(`session-${sessionId}`)
        if(!session){
            return res.status(400).json({message: "session expired"})
        }

        req.user = typeof session === "string" ? JSON.parse(session) : session;

        next();

    } catch (error) {
        return res.status(500).json({message: `protect error - ${error}`})
    }
}

export default protect;