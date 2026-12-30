const pool = require("../config/db");

// Search by numeric ID or username
const searchUsers = async (req, res) => {
    try {
        const query = String(req.query.q || "").trim();

        if (query.length < 1) {
            return res.status(200).json({ users: [] });
        }

        const currentUserId = Number(req.user.id);

        const result = await pool.query(
            `SELECT id, username, bio, profile_image_url
             FROM users
             WHERE id <> $1
               AND (
                   id::text = $2
                   OR username ILIKE $3
               )
             ORDER BY
               CASE WHEN id::text = $2 THEN 0 ELSE 1 END,
               username ASC
             LIMIT 20`,
            [currentUserId, query, `%${query}%`]
        );

        res.status(200).json({
            users: result.rows
        });

    } catch (error) {
        console.error("Search users error:", error);

        res.status(500).json({
            message: "Unable to search users."
        });
    }
};


// Send connection request
const sendConnectionRequest = async (req, res) => {
    try {
        const senderId = Number(req.user.id);
        const receiverId = Number(req.params.userId);

        if (!Number.isInteger(receiverId) || receiverId <= 0) {
            return res.status(400).json({
                message: "Invalid user ID."
            });
        }

        if (senderId === receiverId) {
            return res.status(400).json({
                message: "You cannot send a request to yourself."
            });
        }

        const user = await pool.query(
            "SELECT id FROM users WHERE id = $1",
            [receiverId]
        );

        if (!user.rows.length) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        const existing = await pool.query(
            `SELECT id, status
             FROM connection_requests
             WHERE sender_id = $1 AND receiver_id = $2`,
            [senderId, receiverId]
        );

        if (existing.rows.length) {
            return res.status(409).json({
                message: "You have already sent a request.",
                request: existing.rows[0]
            });
        }

        const result = await pool.query(
            `INSERT INTO connection_requests
                (sender_id, receiver_id, status)
             VALUES ($1, $2, 'pending')
             RETURNING id, sender_id, receiver_id, status, created_at`,
            [senderId, receiverId]
        );

        res.status(201).json({
            message: "Connection request sent!",
            request: result.rows[0]
        });

    } catch (error) {
        console.error("Connection request error:", error);

        res.status(500).json({
            message: "Unable to send connection request."
        });
    }
};

module.exports = {
    searchUsers,
    sendConnectionRequest
};