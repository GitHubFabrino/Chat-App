import express from "express";

const router = express.Router();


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