
const pool = require("../config/db");

// Get logged-in user's profile
const getMyProfile = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, username, email, bio, profile_image_url, created_at
             FROM users WHERE id = $1`,
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        res.status(200).json({
            user: result.rows[0]
        });
    } catch (error) {
        console.error("Get profile error:", error.message);
        res.status(500).json({
            message: "Error fetching profile."
        });
    }
};

// Update logged-in user's profile
const updateProfile = async (req, res) => {
    try {
        const { username, bio, profile_image_url } = req.body;

        let imageUrl = profile_image_url;

        if (req.file) {
            if (!req.file.mimetype.startsWith("image/")) {
                return res.status(400).json({
                    message: "Please upload an image file for your profile picture."
                });
            }

            imageUrl =
                `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
        }

        const result = await pool.query(
            `UPDATE users
             SET username = COALESCE($1, username),
                 bio = COALESCE($2, bio),
                 profile_image_url = COALESCE($3, profile_image_url)
             WHERE id = $4
             RETURNING id, username, email, bio, profile_image_url`,
            [
                username || null,
                bio === undefined ? null : bio,
                imageUrl === undefined ? null : imageUrl,
                req.user.id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        res.status(200).json({
            message: "Profile updated successfully.",
            user: result.rows[0]
        });
    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Username already exists."
            });
        }

        console.error("Update profile error:", error.message);
        res.status(500).json({
            message: "Error updating profile."
        });
    }
};

// View another user's public profile
const getUserProfile = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `SELECT id, username, bio, profile_image_url, created_at
             FROM users WHERE id = $1`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error("Get public profile error:", error.message);
        res.status(500).json({
            message: "Error fetching user profile."
        });
    }
};

module.exports = {
    getMyProfile,
    updateProfile,
    getUserProfile
};
