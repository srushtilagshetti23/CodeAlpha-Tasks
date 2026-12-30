
const {
    createPost,
    getAllPosts,
    getPostById,
    getPostsByUser,
    updatePost,
    deletePost
} = require("../models/postModel");

// Create post with an optional uploaded image
const addPost = async (req, res) => {
    try {
        const { content, image_url } = req.body;
        const uploadedImage = req.file
            ? `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`
            : null;

        const finalImageUrl = uploadedImage || image_url || null;

        if ((!content || !content.trim()) && !finalImageUrl) {
            return res.status(400).json({
                message: "Post content or image is required."
            });
        }

        if (req.file && !req.file.mimetype.startsWith("image/")) {
            return res.status(400).json({
                message: "Please upload an image file."
            });
        }

        const post = await createPost(
            req.user.id,
            content?.trim() || null,
            finalImageUrl
        );

        res.status(201).json({
            message: "Post created successfully!",
            post
        });
    } catch (error) {
        console.error("Create post error:", error.message);
        res.status(500).json({
            message: "Failed to create post."
        });
    }
};

// Get all posts
const fetchAllPosts = async (req, res) => {
    try {
        const posts = await getAllPosts();

        res.status(200).json({
            count: posts.length,
            posts
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Failed to fetch posts."
        });
    }
};

// Get single post
const fetchPost = async (req, res) => {
    try {
        const post = await getPostById(req.params.id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found."
            });
        }

        res.status(200).json(post);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Failed to fetch post."
        });
    }
};

// Get user's posts
const fetchUserPosts = async (req, res) => {
    try {
        const posts = await getPostsByUser(req.params.userId);

        res.status(200).json({
            count: posts.length,
            posts
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Failed to fetch user posts."
        });
    }
};

// Update own post
const editPost = async (req, res) => {
    try {
        const { content, image_url } = req.body;

        if (content === undefined && image_url === undefined) {
            return res.status(400).json({
                message: "Provide content or image_url to update."
            });
        }

        if (
            content !== undefined &&
            (!content || !content.trim()) &&
            image_url === undefined
        ) {
            return res.status(400).json({
                message: "Post content cannot be empty."
            });
        }

        const post = await updatePost(
            req.params.id,
            req.user.id,
            content === undefined ? null : content,
            image_url === undefined ? null : image_url
        );

        if (!post) {
            return res.status(404).json({
                message: "Post not found or you are not the owner."
            });
        }

        res.status(200).json({
            message: "Post updated successfully!",
            post
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Failed to update post."
        });
    }
};

// Delete own post
const removePost = async (req, res) => {
    try {
        const post = await deletePost(req.params.id, req.user.id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found or you are not the owner."
            });
        }

        res.status(200).json({
            message: "Post deleted successfully!"
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: "Failed to delete post."
        });
    }
};

module.exports = {
    addPost,
    fetchAllPosts,
    fetchPost,
    fetchUserPosts,
    editPost,
    removePost
};
