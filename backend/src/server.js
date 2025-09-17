
import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import authRoute from "./routes/auth.route.js";
import messageRoute from "./routes/message.route.js";
import path from "path";
const app = express();
dotenv.config();
const _dirname = path.resolve();
app.use(express.json());
app.use(cookieParser());

const PORT = process.env.PORT || 8000;

// endpoint
app.use("/api/auth", authRoute);
app.use("/api/messages", messageRoute);


// Configuration pour la production
if (process.env.NODE_ENV === "production") {
    // Servir les fichiers statiques du frontend
    app.use(express.static(path.join(_dirname, "../frontend/dist")));
    
    // Route de secours pour le routage côté client
    app.get(/^\/(?!api).*/, (req, res) => {
        res.sendFile(path.join(_dirname, "../frontend/dist/index.html"));
    });
}
 
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
