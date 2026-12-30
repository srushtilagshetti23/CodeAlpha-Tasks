const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    searchUsers,
    sendConnectionRequest
} = require("../controllers/userController");

router.get("/search", authMiddleware, searchUsers);
router.post("/:userId/request", authMiddleware, sendConnectionRequest);

module.exports = router;