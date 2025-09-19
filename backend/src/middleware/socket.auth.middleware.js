import jwt from "jsonwebtoken";
import { ENV } from "../lib/env.js";
import User from "../models/User.js";

export const socketAuthMiddleware = async (socket, next) => {
    try {

        //extract token
        console.log("------------------------------------------------");
        console.log("handshake headers:", socket.handshake?.headers);
        console.log("handshake auth keys:", Object.keys(socket.handshake?.auth || {}));
        console.log("------------------------------------------------");

        const cookieHeader = socket.handshake?.headers?.cookie || "";
        const jwtCookie = cookieHeader
            .split(";")
            .map((c) => c.trim())
            .find((cookie) => cookie.startsWith("jwt="));

        // Prefer cookie token; fallback to handshake auth token
        let token = jwtCookie ? jwtCookie.split("=")[1] : undefined;
        if (!token) {
            const authToken = socket.handshake?.auth?.token;
            if (typeof authToken === "string" && authToken.length > 0) {
                // Support both raw token and "Bearer <token>"
                token = authToken.startsWith("Bearer ") ? authToken.slice(7) : authToken;
                console.log("using token from handshake.auth");
            }
        }

        if (!token) {
            console.log("socket connection rejected: No token found (cookie or handshake.auth.token)");
            return next(new Error("unauthorized - Socket connection rejected"));
        }

        const decodedToken = jwt.verify(token, ENV.JWT_SECRET);
        if(!decodedToken) {
            console.log("socket connection rejected: Invalid token");
            return next(new Error("unauthorized - Socket connection rejected"));
        }
        
        const user = await User.findById(decodedToken.id).select("-password");
        if(!user) {
            console.log("socket connection rejected: User not found");
            return next(new Error("unauthorized - Socket connection rejected"));
        }
        
        socket.user = user;
        socket.userId = user._id.toString();

        console.log("socket connection for user " + socket.user.fullname + " accepted");
        next();
    } catch (error) {
        console.log("socket connection error: Error verifying token:", error);
        next(new Error("unauthorized - Socket connection rejected"));
    }
}