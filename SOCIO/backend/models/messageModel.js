
const pool = require("../config/db");

// SEND MESSAGE
const sendMessage = async (senderId, receiverId, content) => {
    const result = await pool.query(
        `INSERT INTO messages (sender_id, receiver_id, content)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [senderId, receiverId, content]
    );

    return result.rows[0];
};

// GET CONVERSATION
const getConversation = async (userId, otherUserId) => {
    const result = await pool.query(
        `SELECT
            m.id,
            m.sender_id,
            m.receiver_id,
            m.content,
            m.created_at,
            m.is_read,
            sender.username AS sender_username,
            receiver.username AS receiver_username
         FROM messages m
         JOIN users sender ON sender.id = m.sender_id
         JOIN users receiver ON receiver.id = m.receiver_id
         WHERE
            (m.sender_id = $1 AND m.receiver_id = $2)
            OR
            (m.sender_id = $2 AND m.receiver_id = $1)
         ORDER BY m.created_at ASC, m.id ASC`,
        [userId, otherUserId]
    );

    return result.rows;
};

// GET CONVERSATION LIST
const getConversations = async (userId) => {
    const result = await pool.query(
        `WITH last_messages AS (
            SELECT DISTINCT ON (
                CASE
                    WHEN sender_id = $1 THEN receiver_id
                    ELSE sender_id
                END
            )
                CASE
                    WHEN sender_id = $1 THEN receiver_id
                    ELSE sender_id
                END AS other_user_id,
                id,
                sender_id,
                content,
                created_at
            FROM messages
            WHERE sender_id = $1 OR receiver_id = $1
            ORDER BY
                CASE
                    WHEN sender_id = $1 THEN receiver_id
                    ELSE sender_id
                END,
                created_at DESC,
                id DESC
        )
        SELECT
            u.id,
            u.username,
            u.profile_image_url,
            lm.content AS last_message,
            lm.created_at AS last_message_at,
            lm.sender_id AS last_message_sender_id,
            COUNT(unread.id)::INTEGER AS unread_count
        FROM last_messages lm
        JOIN users u ON u.id = lm.other_user_id
        LEFT JOIN messages unread
            ON unread.sender_id = u.id
            AND unread.receiver_id = $1
            AND unread.is_read = FALSE
        GROUP BY
            u.id,
            u.username,
            u.profile_image_url,
            lm.content,
            lm.created_at,
            lm.sender_id
        ORDER BY lm.created_at DESC`,
        [userId]
    );

    return result.rows;
};

// MARK MESSAGES AS READ
const markMessagesRead = async (userId, otherUserId) => {
    const result = await pool.query(
        `UPDATE messages
         SET is_read = TRUE
         WHERE sender_id = $1
           AND receiver_id = $2
           AND is_read = FALSE`,
        [otherUserId, userId]
    );

    return result.rowCount;
};

module.exports = {
    sendMessage,
    getConversation,
    getConversations,
    markMessagesRead
};
