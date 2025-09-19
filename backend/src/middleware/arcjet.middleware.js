import aj from "../lib/arcjet.js";
import { isSpoofedBot } from "@arcjet/inspect";
import { ENV } from "../lib/env.js";

export const arcjetProtection = async (req, res, next) => {
    try {

        const decision = await aj.protect(req);
        console.log("Arcjet decision:", decision);
        console.log("Decision denied?", decision.isDenied());
        console.log("Decision reason?", decision.reason);


        if (decision.isDenied()) {
            // In non-production, don't block requests; just log and continue
            const isNonProd = (ENV.ARCJET_ENV && ENV.ARCJET_ENV.toLowerCase() !== "production") || (ENV.NODE_ENV && ENV.NODE_ENV.toLowerCase() !== "production");
            if (isNonProd) {
                console.log("[Arcjet][DEV] Deny decision (", decision.reason.type, ") but allowing due to dev mode");
                return next();
            }
            if (decision.reason.isRateLimit()) {
                console.log("Rate limit exceeded");
                return res.status(429).json({ message: "Too many requests" });
            }else if (decision.reason.isBot()) {
                console.log("Bot detected" , decision.reason.isBot());
                return res.status(403).json({ message: "Bot detected" });
            }else {
                console.log("Access denied by security policy");
                return res.status(403).json({ message: "Access denied by security policy" });
            }
        }

        // In dev, don't block spoofed bot either
        const isNonProd = (ENV.ARCJET_ENV && ENV.ARCJET_ENV.toLowerCase() !== "production") || (ENV.NODE_ENV && ENV.NODE_ENV.toLowerCase() !== "production");
        if (decision.results.some(isSpoofedBot)) {
            if (isNonProd) {
                console.log("[Arcjet][DEV] Spoofed bot detected but allowing due to dev mode");
            } else {
                console.log("Spoofed bot detected");
                return res.status(403).json({ error: "Spoofed bot detected" , message: "Spoofed bot detected" });
            }
        }

        next();
        
    } catch (error) {
        console.error("Error in arcjetProtection middleware:", error);
        next();
    }
}