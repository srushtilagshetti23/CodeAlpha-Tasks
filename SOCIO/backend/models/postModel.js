
const pool = require("../config/db");

// Create post
const createPost = async (userId, content, imageUrl) => {
    const result = await pool.query(
        `INSERT INTO posts (user_id, content, image_url)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [userId, content, imageUrl]
    );

    return result.rows[0];
};

// Get all posts
const getAllPosts = async () => {
    const result = await pool.query(
        `SELECT posts.id, posts.user_id, users.username,
                posts.content, posts.image_url,
                posts.created_at, posts.updated_at
         FROM posts
         JOIN users ON posts.user_id = users.id
         ORDER BY posts.created_at DESC`
    );

    return result.rows;
};

// Get post by ID
const getPostById = async (id) => {
    const result = await pool.query(
        `SELECT posts.id, posts.user_id, users.username,
                posts.content, posts.image_url,
                posts.created_at, posts.updated_at
         FROM posts
         JOIN users ON posts.user_id = users.id
         WHERE posts.id = $1`,
        [id]
    );

    return result.rows[0];
};

// Get posts by user
const getPostsByUser = async (userId) => {
    const result = await pool.query(
        `SELECT posts.id, posts.user_id, users.username,
                posts.content, posts.image_url,
                posts.created_at, posts.updated_at
         FROM posts
         JOIN users ON posts.user_id = users.id
         WHERE posts.user_id = $1
         ORDER BY posts.created_at DESC`,
        [userId]
    );

    return result.rows;
};

// Update post
const updatePost = async (id, userId, content, imageUrl) => {
    const result = await pool.query(
        `UPDATE posts
         SET content = COALESCE($1, content),
             image_url = COALESCE($2, image_url),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $3 AND user_id = $4
         RETURNING *`,
        [content, imageUrl, id, userId]
    );

    return result.rows[0];
};

// Delete post
const deletePost = async (id, userId) => {
    const result = await pool.query(
        `DELETE FROM posts
         WHERE id = $1 AND user_id = $2
         RETURNING *`,
        [id, userId]
    );

    return result.rows[0];
};

module.exports = {
    createPost,
    getAllPosts,
    getPostById,
    getPostsByUser,
    updatePost,
    deletePost
};
