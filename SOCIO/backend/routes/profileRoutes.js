
const express = require("express");
const router = express.Router();

const {
    getMyProfile,
    updateProfile,
    getUserProfile
} = require("../controllers/profileController");

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.get("/me", authMiddleware, getMyProfile);
router.put("/me", authMiddleware, upload.single("image"), updateProfile);
router.get("/:id", authMiddleware, getUserProfile);

module.exports = router;
