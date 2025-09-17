
import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import authRoute from "./routes/auth.route.js";
import messageRoute from "./routes/message.route.js";
const app = express();
dotenv.config();

app.use(express.json());
app.use(cookieParser());

const PORT = process.env.PORT || 8000;

// endpoint
app.use("/api/auth", authRoute);
app.use("/api/messages", messageRoute);


app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
