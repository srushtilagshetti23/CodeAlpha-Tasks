
const {
    likePost,
    unlikePost,
    getPostLikes,
    getUserLikedPostIds,
    addComment,
    getPostComments,
    updateComment,
    deleteComment,
    checkPost
} = require("../models/interactionModel");

// LIKE POST
const like = async (req, res) => {
    try {
        const postId = Number(req.params.postId);

        if (!Number.isInteger(postId) || postId <= 0) {
            return res.status(400).json({
                message: "Invalid post ID."
            });
        }

        if (!(await checkPost(postId))) {
            return res.status(404).json({
                message: "Post not found."
            });
        }

        const result = await likePost(req.user.id, postId);

        res.status(200).json({
            message: result
                ? "Post liked successfully!"
                : "You have already liked this post."
        });
    } catch (error) {
        console.error("Like error:", error.message);
        res.status(500).json({
            message: "Failed to like post."
        });
    }
};

// UNLIKE POST
const unlike = async (req, res) => {
    try {
        const postId = Number(req.params.postId);

        if (!Number.isInteger(postId) || postId <= 0) {
            return res.status(400).json({
                message: "Invalid post ID."
            });
        }

        if (!(await checkPost(postId))) {
            return res.status(404).json({
                message: "Post not found."
            });
        }

        const result = await unlikePost(req.user.id, postId);

        if (!result) {
            return res.status(404).json({
                message: "You have not liked this post."
            });
        }

        res.status(200).json({
            message: "Post unliked successfully!"
        });
    } catch (error) {
        console.error("Unlike error:", error.message);
        res.status(500).json({
            message: "Failed to unlike post."
        });
    }
};

// GET LIKES
const fetchLikes = async (req, res) => {
    try {
        const postId = Number(req.params.postId);

        if (!Number.isInteger(postId) || postId <= 0) {
            return res.status(400).json({
                message: "Invalid post ID."
            });
        }

        if (!(await checkPost(postId))) {
            return res.status(404).json({
                message: "Post not found."
            });
        }

        const likes = await getPostLikes(postId);

        res.status(200).json({
            post_id: postId,
            total_likes: likes.length,
            likes
        });
    } catch (error) {
        console.error("Fetch likes error:", error.message);
        res.status(500).json({
            message: "Failed to fetch likes."
        });
    }
};

// ADD COMMENT
const createComment = async (req, res) => {
    try {
        const postId = Number(req.params.postId);
        const { content } = req.body;

        if (!Number.isInteger(postId) || postId <= 0) {
            return res.status(400).json({
                message: "Invalid post ID."
            });
        }

        if (!content || !content.trim()) {
            return res.status(400).json({
                message: "Comment content is required."
            });
        }

        if (!(await checkPost(postId))) {
            return res.status(404).json({
                message: "Post not found."
            });
        }

        const comment = await addComment(
            req.user.id,
            postId,
            content.trim()
        );

        res.status(201).json({
            message: "Comment added successfully!",
            comment
        });
    } catch (error) {
        console.error("Add comment error:", error.message);
        res.status(500).json({
            message: "Failed to add comment."
        });
    }
};

// GET COMMENTS
const fetchComments = async (req, res) => {
    try {
        const postId = Number(req.params.postId);

        if (!Number.isInteger(postId) || postId <= 0) {
            return res.status(400).json({
                message: "Invalid post ID."
            });
        }

        if (!(await checkPost(postId))) {
            return res.status(404).json({
                message: "Post not found."
            });
        }

        const comments = await getPostComments(postId);

        res.status(200).json({
            post_id: postId,
            total_comments: comments.length,
            comments
        });
    } catch (error) {
        console.error("Fetch comments error:", error.message);
        res.status(500).json({
            message: "Failed to fetch comments."
        });
    }
};

// UPDATE COMMENT
const editComment = async (req, res) => {
    try {
        const commentId = Number(req.params.commentId);
        const { content } = req.body;

        if (!Number.isInteger(commentId) || commentId <= 0) {
            return res.status(400).json({
                message: "Invalid comment ID."
            });
        }

        if (!content || !content.trim()) {
            return res.status(400).json({
                message: "Comment content is required."
            });
        }

        const comment = await updateComment(
            commentId,
            req.user.id,
            content.trim()
        );

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found or you are not the owner."
            });
        }

        res.status(200).json({
            message: "Comment updated successfully!",
            comment
        });
    } catch (error) {
        console.error("Update comment error:", error.message);
        res.status(500).json({
            message: "Failed to update comment."
        });
    }
};

// DELETE COMMENT
const removeComment = async (req, res) => {
    try {
        const commentId = Number(req.params.commentId);

        if (!Number.isInteger(commentId) || commentId <= 0) {
            return res.status(400).json({
                message: "Invalid comment ID."
            });
        }

        const comment = await deleteComment(
            commentId,
            req.user.id
        );

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found or you are not the owner."
            });
        }

        res.status(200).json({
            message: "Comment deleted successfully!"
        });
    } catch (error) {
        console.error("Delete comment error:", error.message);
        res.status(500).json({
            message: "Failed to delete comment."
        });
    }
};

// GET CURRENT USER'S LIKED POSTS
const fetchMyLikes = async (req, res) => {
    try {
        const postIds = await getUserLikedPostIds(req.user.id);

        res.status(200).json({
            likedPostIds: postIds
        });

    } catch (error) {
        console.error("Fetch my likes error:", error);

        res.status(500).json({
            message: "Failed to fetch your liked posts."
        });
    }
};

module.exports = {
    like,
    unlike,
    fetchLikes,
    fetchMyLikes,
    createComment,
    fetchComments,
    editComment,
    removeComment
};
