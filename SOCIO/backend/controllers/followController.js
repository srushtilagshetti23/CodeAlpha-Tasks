
const {
    checkUser,
    followUser,
    unfollowUser,
    getFollowers,
    getFollowing
} = require("../models/followModel");

// Follow a user
const follow = async (req, res) => {
    try {
        const followerId = req.user.id;
        const followingId = Number(req.params.userId);

        if (!Number.isInteger(followingId) || followingId <= 0) {
            return res.status(400).json({
                message: "Invalid user ID."
            });
        }

        if (followerId === followingId) {
            return res.status(400).json({
                message: "You cannot follow yourself."
            });
        }

        const userExists = await checkUser(followingId);

        if (!userExists) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        const result = await followUser(followerId, followingId);

        if (!result) {
            return res.status(409).json({
                message: "You are already following this user."
            });
        }

        res.status(201).json({
            message: "User followed successfully!",
            follow: result
        });

    } catch (error) {
        console.error("Follow error:", error.message);

        res.status(500).json({
            message: "Error following user."
        });
    }
};

// Unfollow a user
const unfollow = async (req, res) => {
    try {
        const followerId = req.user.id;
        const followingId = Number(req.params.userId);

        if (!Number.isInteger(followingId) || followingId <= 0) {
            return res.status(400).json({
                message: "Invalid user ID."
            });
        }

        const userExists = await checkUser(followingId);

        if (!userExists) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        const result = await unfollowUser(followerId, followingId);

        if (!result) {
            return res.status(404).json({
                message: "You are not following this user."
            });
        }

        res.status(200).json({
            message: "User unfollowed successfully!"
        });

    } catch (error) {
        console.error("Unfollow error:", error.message);

        res.status(500).json({
            message: "Error unfollowing user."
        });
    }
};

// View followers
const fetchFollowers = async (req, res) => {
    try {
        const userId = Number(req.params.userId);

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({
                message: "Invalid user ID."
            });
        }

        if (!(await checkUser(userId))) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        const followers = await getFollowers(userId);

        res.status(200).json({
            user_id: userId,
            total_followers: followers.length,
            followers
        });

    } catch (error) {
        console.error("Fetch followers error:", error.message);

        res.status(500).json({
            message: "Error fetching followers."
        });
    }
};

// View following
const fetchFollowing = async (req, res) => {
    try {
        const userId = Number(req.params.userId);

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({
                message: "Invalid user ID."
            });
        }

        if (!(await checkUser(userId))) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        const following = await getFollowing(userId);

        res.status(200).json({
            user_id: userId,
            total_following: following.length,
            following
        });

    } catch (error) {
        console.error("Fetch following error:", error.message);

        res.status(500).json({
            message: "Error fetching following."
        });
    }
};

module.exports = {
    follow,
    unfollow,
    fetchFollowers,
    fetchFollowing
};
