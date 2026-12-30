const {
    createStory,
    getStoriesForUser
} = require("../models/storyModel");

const create = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select an image or video."
            });
        }

        const userId = Number(req.user.id);
        const mediaUrl = `/uploads/${req.file.filename}`;
        const mediaType = req.file.mimetype;

        const caption = String(req.body.caption || "").trim();

        const story = await createStory(
            userId,
            mediaUrl,
            mediaType,
            caption
        );

        res.status(201).json({
            message: "Story shared successfully!",
            story
        });

    } catch (error) {
        console.error("Create story error:", error);

        res.status(500).json({
            message: "Unable to upload story."
        });
    }
};

const getFeed = async (req, res) => {
    try {
        const stories = await getStoriesForUser(
            Number(req.user.id)
        );

        res.status(200).json({ stories });

    } catch (error) {
        console.error("Get stories error:", error);

        res.status(500).json({
            message: "Unable to load stories."
        });
    }
};

module.exports = {
    create,
    getFeed
};