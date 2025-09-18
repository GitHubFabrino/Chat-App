import jwt from "jsonwebtoken";
import { ENV } from "../lib/env.js";
import User from "../models/User.js";

export const protectedRoute = async (req, res, next) => {
    
    try {
        const token = req.cookies.jwt;
        if(!token) {
            console.error("No token found in cookies");
            return res.status(401).json({message: "Unauthorized"});
        }

        const decodedToken = jwt.verify(token, ENV.JWT_SECRET);
        if(!decodedToken) {
            console.error("Invalid token");
            return res.status(401).json({message: "Unauthorized"});
        }
        console.log(decodedToken);
        const user = await User.findById(decodedToken.id).select("-password");
        if(!user) {
            console.error("User not found");
            return res.status(404).json({message: "User not found"});
        }

        req.user = user;
        next();
    } catch (error) {
        console.error("Error verifying token:", error);
         res.status(500).json({message: "Internal server error"});
    }
}
