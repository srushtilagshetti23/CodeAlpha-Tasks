
const pool = require("../config/db");

// LIKE A POST
const likePost = async (userId, postId) => {
    const result = await pool.query(
        `INSERT INTO likes (user_id, post_id)
         VALUES ($1, $2)
         ON CONFLICT (user_id, post_id) DO NOTHING
         RETURNING *`,
        [userId, postId]
    );

    return result.rows[0];
};

// UNLIKE A POST
const unlikePost = async (userId, postId) => {
    const result = await pool.query(
        `DELETE FROM likes
         WHERE user_id = $1 AND post_id = $2
         RETURNING *`,
        [userId, postId]
    );

    return result.rows[0];
};

// GET ALL LIKES ON A POST
const getPostLikes = async (postId) => {
    const result = await pool.query(
        `SELECT likes.id, likes.user_id, users.username,
                likes.created_at
         FROM likes
         JOIN users ON likes.user_id = users.id
         WHERE likes.post_id = $1
         ORDER BY likes.created_at DESC`,
        [postId]
    );

    return result.rows;
};

// GET THE CURRENT USER'S LIKED POST IDs
const getUserLikedPostIds = async (userId) => {
    const result = await pool.query(
        `SELECT post_id
         FROM likes
         WHERE user_id = $1`,
        [userId]
    );

    return result.rows.map(row => Number(row.post_id));
};

// ADD COMMENT
const addComment = async (userId, postId, content) => {
    const result = await pool.query(
        `INSERT INTO comments (user_id, post_id, content)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [userId, postId, content]
    );

    return result.rows[0];
};

// GET POST COMMENTS
const getPostComments = async (postId) => {
    const result = await pool.query(
        `SELECT comments.id, comments.user_id,
                users.username, comments.post_id,
                comments.content, comments.created_at,
                comments.updated_at
         FROM comments
         JOIN users ON comments.user_id = users.id
         WHERE comments.post_id = $1
         ORDER BY comments.created_at DESC`,
        [postId]
    );

    return result.rows;
};

// UPDATE COMMENT
const updateComment = async (commentId, userId, content) => {
    const result = await pool.query(
        `UPDATE comments
         SET content = $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2 AND user_id = $3
         RETURNING *`,
        [content, commentId, userId]
    );

    return result.rows[0];
};

// DELETE COMMENT
const deleteComment = async (commentId, userId) => {
    const result = await pool.query(
        `DELETE FROM comments
         WHERE id = $1 AND user_id = $2
         RETURNING *`,
        [commentId, userId]
    );

    return result.rows[0];
};

// CHECK POST EXISTS
const checkPost = async (postId) => {
    const result = await pool.query(
        "SELECT id FROM posts WHERE id = $1",
        [postId]
    );

    return result.rows.length > 0;
};

module.exports = {
    likePost,
    unlikePost,
    getPostLikes,
    getUserLikedPostIds,
    addComment,
    getPostComments,
    updateComment,
    deleteComment,
    checkPost
};
