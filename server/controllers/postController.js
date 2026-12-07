const Post = require("../models/post");
const User = require("../models/User");

// Create post
const createPost = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Post text is required." });
    }

    const post = await Post.create({
      author: (await User.findById(req.user.userId))?.name || "Student",
      userId: req.user.userId,
      text: text.trim(),
    });

    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all posts
const getPosts = async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update post
const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found." });
    }

    if (post.userId.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Not allowed." });
    }

    post.text = req.body.text?.trim() || post.text;
    await post.save();

    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete post
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found." });
    }

    if (post.userId.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Not allowed." });
    }

    await post.deleteOne();
    res.json({ message: "Post deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Like / Unlike post
const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found." });
    }

    const userId = req.user.userId;
    const alreadyLiked = post.likedBy.some(
      (id) => id.toString() === userId
    );

    if (alreadyLiked) {
      post.likedBy.pull(userId);
    } else {
      post.likedBy.push(userId);
    }

    post.likes = post.likedBy.length;
    await post.save();

    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createPost,
  getPosts,
  updatePost,
  deletePost,
  toggleLike,
};
