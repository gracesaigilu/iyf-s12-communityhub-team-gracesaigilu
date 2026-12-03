const express = require('express');
const Post = require('../models/Post');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// GET all posts
router.get('/', async (req, res) => {
  const posts = await Post.find().populate('author', 'username email').sort({ createdAt: -1 });
  res.json(posts);
});

// POST create post (Protected)
router.post('/', authMiddleware, async (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) return res.status(400).json({ message: 'Title and content required' });

  const post = await Post.create({ title, content, author: req.user._id });
  res.status(201).json(post);
});

// PUT edit post (Owner or Admin only)
router.put('/:id', authMiddleware, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });

  const isOwner = post.author.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    return res.status(403).json({ message: 'Not authorized to edit this post' });
  }

  post.title = req.body.title || post.title;
  post.content = req.body.content || post.content;
  await post.save();
  res.json(post);
});

// DELETE post (Owner only)
router.delete('/:id', authMiddleware, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });

  if (post.author.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not authorized to delete this post' });
  }

  await post.deleteOne();
  res.json({ message: 'Post deleted' });
});

module.exports = router;
