
const pool = require("../config/db");

const {
    sendMessage: saveMessage,
    getConversation: fetchConversation,
    getConversations: fetchConversations,
    markMessagesRead
} = require("../models/messageModel");

// GET ALL CONVERSATIONS
const getConversations = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const conversations = await fetchConversations(userId);

        res.status(200).json({ conversations });
    } catch (error) {
        console.error("Get conversations error:", error);
        res.status(500).json({
            message: "Unable to load conversations."
        });
    }
};

// GET MESSAGES WITH A USER
const getConversation = async (req, res) => {
    try {
        const userId = Number(req.user.id);
        const otherUserId = Number(req.params.userId);

        if (!Number.isInteger(otherUserId) || otherUserId <= 0) {
            return res.status(400).json({
                message: "Invalid user ID."
            });
        }

        if (userId === otherUserId) {
            return res.status(400).json({
                message: "You cannot message yourself."
            });
        }

        const user = await pool.query(
            `SELECT id, username, profile_image_url
             FROM users WHERE id = $1`,
            [otherUserId]
        );

        if (!user.rows.length) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        await markMessagesRead(userId, otherUserId);

        const messages = await fetchConversation(
            userId,
            otherUserId
        );

        res.status(200).json({
            user: user.rows[0],
            messages
        });
    } catch (error) {
        console.error("Get conversation error:", error);
        res.status(500).json({
            message: "Unable to load conversation."
        });
    }
};

// SEND MESSAGE
const send = async (req, res) => {
    try {
        const senderId = Number(req.user.id);
        const receiverId = Number(req.params.userId);
        const content = String(req.body.content || "").trim();

        if (!Number.isInteger(receiverId) || receiverId <= 0) {
            return res.status(400).json({
                message: "Invalid receiver ID."
            });
        }

        if (senderId === receiverId) {
            return res.status(400).json({
                message: "You cannot message yourself."
            });
        }

        if (!content) {
            return res.status(400).json({
                message: "Message cannot be empty."
            });
        }

        if (content.length > 5000) {
            return res.status(400).json({
                message: "Message cannot exceed 5000 characters."
            });
        }

        const receiver = await pool.query(
            "SELECT id FROM users WHERE id = $1",
            [receiverId]
        );

        if (!receiver.rows.length) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        const message = await saveMessage(
            senderId,
            receiverId,
            content
        );

        res.status(201).json({
            message: "Message sent successfully.",
            data: message
        });
    } catch (error) {
        console.error("Send message error:", error);
        res.status(500).json({
            message: "Unable to send message."
        });
    }
};

module.exports = {
    getConversations,
    getConversation,
    send
};
