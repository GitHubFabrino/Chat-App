

import jwt from "jsonwebtoken";
import { ENV } from "./env.js";

export const generateToken = (id , res) => {

    const { JWT_SECRET  , NODE_ENV} = ENV;

    if(!JWT_SECRET || !NODE_ENV){
        throw new Error("Please provide JWT_SECRET and NODE_ENV in the environment variables");
    }
    const token = jwt.sign({id}, JWT_SECRET, {expiresIn: "1d"});
    res.cookie("jwt", token, {
        httpOnly: true,
        secure: NODE_ENV === "production" ? true : false,
        sameSite: "strict",
        maxAge: 24 * 60 * 60 * 1000, // 1 day
    });
};