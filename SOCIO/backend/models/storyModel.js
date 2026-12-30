const pool = require("../config/db");

const createStory = async (
    userId,
    mediaUrl,
    mediaType,
    caption
) => {
    const result = await pool.query(
        `INSERT INTO stories
            (user_id, media_url, media_type, caption, expires_at)
         VALUES
            ($1, $2, $3, $4, NOW() + INTERVAL '24 hours')
         RETURNING *`,
        [userId, mediaUrl, mediaType, caption]
    );

    return result.rows[0];
};

const getStoriesForUser = async (userId) => {
    const result = await pool.query(
        `SELECT
            stories.id,
            stories.user_id,
            stories.media_url,
            stories.media_type,
            stories.caption,
            stories.created_at,
            stories.expires_at,
            users.username,
            users.profile_image_url
         FROM stories
         JOIN users ON users.id = stories.user_id
         WHERE stories.expires_at > NOW()
           AND (
               stories.user_id = $1
               OR stories.user_id IN (
                   SELECT following_id
                   FROM follows
                   WHERE follower_id = $1
               )
           )
         ORDER BY stories.created_at DESC`,
        [userId]
    );

    return result.rows;
};

module.exports = {
    createStory,
    getStoriesForUser
};