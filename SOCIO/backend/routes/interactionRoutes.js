
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    like,
    unlike,
    fetchLikes,
    fetchMyLikes,
    createComment,
    fetchComments,
    editComment,
    removeComment
} = require("../controllers/interactionController");

// LIKE / UNLIKE / VIEW LIKES
router.post("/posts/:postId/likes", authMiddleware, like);
router.delete("/posts/:postId/likes", authMiddleware, unlike);
router.get("/posts/:postId/likes", authMiddleware, fetchLikes);
router.get("/likes/me", authMiddleware, fetchMyLikes);
// ADD / VIEW COMMENTS
router.post("/posts/:postId/comments", authMiddleware, createComment);
router.get("/posts/:postId/comments", authMiddleware, fetchComments);

// EDIT / DELETE COMMENTS
router.put("/comments/:commentId", authMiddleware, editComment);
router.delete("/comments/:commentId", authMiddleware, removeComment);

module.exports = router;
