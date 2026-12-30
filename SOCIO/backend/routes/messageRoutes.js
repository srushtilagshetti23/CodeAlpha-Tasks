
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    getConversations,
    getConversation,
    send
} = require("../controllers/messageController");

router.get("/conversations", authMiddleware, getConversations);

router.get("/:userId", authMiddleware, getConversation);

router.post("/:userId", authMiddleware, send);

module.exports = router;
