import { getAuth } from 'firebase-admin/auth'
import User from '../models/user.model.js';
import { app } from '../config/firebase.js';
import redis from '../../../shared/redis/redis.js';

const buildSessionPayload = (user) => ({
    userId: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    plan: user.plan || "free",
    credits: user.credits ?? 100,
    totalCredits: user.totalCredits ?? 100,
    planExpiresAt: user.planExpiresAt || null
});

export const login = async (req, res) => {
    try {
        const { token } = req.body;
        const decoded = await getAuth(app).verifyIdToken(token);
        let user = await User.findOne({
            firebaseUid: decoded.uid
        })

        if (!user) {
            user = await User.create({
                firebaseUid: decoded.uid,
                name: decoded.name,
                email: decoded.email,
                avatar: decoded.picture
            })
        }

        const sessionId = crypto.randomUUID();

        await redis.set(`session-${sessionId}`, buildSessionPayload(user), { ex: 7 * 24 * 60 * 60 })

        res.cookie("session", sessionId, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.status(200).json(user)

    } catch (error) {
        return res.status(500).json({ message: `login Error ${error}` })
    }
}


export const logout = async (req, res) => {
    try {

        const sessionId = req.cookies?.session;
        await redis.del(`session-${sessionId}`)

        res.clearCookie('session');

        return res.status(200).json({ message: "Logout Successfully" })
    } catch (error) {

        return res.status(500).json({ message: `logout error: ${error}` })

    }
}

export const updateUserPayment = async (req, res) => {
    try {
        const { plan, credits, userId } = req.body;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "user not found" })
        };

        user.plan = plan;
        user.credits = credits;
        user.totalCredits = credits;
        user.planExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

        await user.save();

        const sessionData = buildSessionPayload(user);

        const sessionId = req.body.sessionId || req.cookies?.session;
        if (sessionId) {
            await redis.set(`session-${sessionId}`, sessionData, { ex: 7 * 24 * 60 * 60 })
        }

        return res.status(200).json({ success: true, user: sessionData })
    } catch (error) {
        return res.status(500).json({message: `update user payment error - ${error}`})
    }
}

export const getUserById = async (req, res) => {
    try {
        const { userId } = req.params;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "user not found" });
        }

        return res.status(200).json(buildSessionPayload(user));
    } catch (error) {
        return res.status(500).json({ message: `get user error - ${error}` });
    }
}

export const deductCredits = async (req, res) => {
    try {
        const { userId, amount, sessionId } = req.body;
        const deductAmount = Number(amount);

        if (!userId || !Number.isFinite(deductAmount) || deductAmount < 0) {
            return res.status(400).json({ message: "Invalid userId or deduction amount" });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "user not found" });
        }

        const currentCredits = user.credits ?? 0;
        if (currentCredits <= 0) {
            return res.status(403).json({
                success: false,
                code: "INSUFFICIENT_CREDITS",
                message: "Insufficient credits",
                credits: 0
            });
        }

        user.credits = Math.max(0, currentCredits - deductAmount);
        await user.save();

        const sessionData = buildSessionPayload(user);
        const activeSessionId = sessionId || req.cookies?.session;
        if (activeSessionId) {
            await redis.set(`session-${activeSessionId}`, sessionData, { ex: 7 * 24 * 60 * 60 });
        }

        return res.status(200).json({ success: true, user: sessionData });
    } catch (error) {
        return res.status(500).json({ message: `deduct credits error - ${error}` });
    }
}