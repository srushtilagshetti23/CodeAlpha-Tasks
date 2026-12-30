
const pool = require("../config/db");

// Check whether user exists
const checkUser = async (userId) => {
    const result = await pool.query(
        "SELECT id FROM users WHERE id = $1",
        [userId]
    );

    return result.rows.length > 0;
};

// Follow a user
const followUser = async (followerId, followingId) => {
    const result = await pool.query(
        `INSERT INTO follows (follower_id, following_id)
         VALUES ($1, $2)
         ON CONFLICT (follower_id, following_id) DO NOTHING
         RETURNING *`,
        [followerId, followingId]
    );

    return result.rows[0];
};

// Unfollow a user
const unfollowUser = async (followerId, followingId) => {
    const result = await pool.query(
        `DELETE FROM follows
         WHERE follower_id = $1 AND following_id = $2
         RETURNING *`,
        [followerId, followingId]
    );

    return result.rows[0];
};

// Get followers
const getFollowers = async (userId) => {
    const result = await pool.query(
        `SELECT users.id, users.username,
                users.bio, users.profile_image_url,
                follows.created_at AS followed_at
         FROM follows
         JOIN users ON follows.follower_id = users.id
         WHERE follows.following_id = $1
         ORDER BY follows.created_at DESC`,
        [userId]
    );

    return result.rows;
};

// Get following
const getFollowing = async (userId) => {
    const result = await pool.query(
        `SELECT users.id, users.username,
                users.bio, users.profile_image_url,
                follows.created_at AS followed_at
         FROM follows
         JOIN users ON follows.following_id = users.id
         WHERE follows.follower_id = $1
         ORDER BY follows.created_at DESC`,
        [userId]
    );

    return result.rows;
};

module.exports = {
    checkUser,
    followUser,
    unfollowUser,
    getFollowers,
    getFollowing
};
