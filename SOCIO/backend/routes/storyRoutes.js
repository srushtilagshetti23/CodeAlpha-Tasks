const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
    create,
    getFeed
} = require("../controllers/storyController");

router.get("/", authMiddleware, getFeed);
router.post("/", authMiddleware, upload.single("media"), create);

module.exports = router;