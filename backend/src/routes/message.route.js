import express from "express";
import { getAllContacts , getMessageByUserId , sendMessage , getChatPartners } from "../controllers/message.controller.js";
import { protectedRoute } from "../middleware/auth.middleware.js";
import { arcjetProtection } from "../middleware/arcjet.middleware.js";
const router = express.Router();


router.use(arcjetProtection, protectedRoute)

router.get("/contacts", getAllContacts);
router.get("/chats", getChatPartners);
router.get("/:id", getMessageByUserId);
router.post("/send/:id", sendMessage);


















router.get("/send", (req, res) => {
    res.send("send");
});


router.get("/get", (req, res) => {
    res.send("get");
});


router.get("/get/:id", (req, res) => {
    res.send("get/:id");
});
export default router;