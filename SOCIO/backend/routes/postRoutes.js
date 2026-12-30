
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
    addPost,
    fetchAllPosts,
    fetchPost,
    fetchUserPosts,
    editPost,
    removePost
} = require("../controllers/postController");

// Create post with optional image upload
router.post("/", authMiddleware, upload.single("image"), addPost);

// Get all posts
router.get("/", authMiddleware, fetchAllPosts);

// Get posts by a particular user
router.get("/user/:userId", authMiddleware, fetchUserPosts);

// Get one post
router.get("/:id", authMiddleware, fetchPost);

// Update post
router.put("/:id", authMiddleware, editPost);

// Delete post
router.delete("/:id", authMiddleware, removePost);

module.exports = router;
