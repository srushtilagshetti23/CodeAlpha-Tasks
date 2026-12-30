
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    follow,
    unfollow,
    fetchFollowers,
    fetchFollowing
} = require("../controllers/followController");

router.post("/:userId/follow", authMiddleware, follow);
router.delete("/:userId/follow", authMiddleware, unfollow);

router.get("/:userId/followers", authMiddleware, fetchFollowers);
router.get("/:userId/following", authMiddleware, fetchFollowing);

module.exports = router;
