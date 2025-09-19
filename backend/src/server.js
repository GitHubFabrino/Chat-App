
import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import authRoute from "./routes/auth.route.js";
import messageRoute from "./routes/message.route.js";
import path from "path";
import { connectToDB } from "./lib/db.js";
import { ENV } from "./lib/env.js"; 
import cors from "cors";
import { io , app , server } from "./lib/socket.js";


app.use(cors({
    origin : ENV.CLIENT_URL,
    credentials : true
}));
dotenv.config();
const _dirname = path.resolve();
// Trust proxy to ensure req.ip is correctly populated (useful in dev behind proxies)
app.set("trust proxy", 1);
app.use(express.json({limit : "50mb"}));
app.use(express.urlencoded({limit : "50mb" , extended : true}));
app.use(cookieParser());


// endpoint
app.use("/api/auth", authRoute);
app.use("/api/messages", messageRoute);


// Configuration pour la production
if (ENV.NODE_ENV === "production") {
    // Servir les fichiers statiques du frontend
    app.use(express.static(path.join(_dirname, "../frontend/dist")));
    
    // Route de secours pour le routage côté client
    app.get(/^\/(?!api).*/, (req, res) => {
        res.sendFile(path.join(_dirname, "../frontend/dist/index.html"));
    });
}
 
server.listen(ENV.PORT, () => {
    console.log(`Server running on port ${ENV.PORT}`)
    connectToDB();
});
