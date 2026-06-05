const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const Post = require('../models/Post');
const authMiddleware = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads')),
  filename: (req, file, cb) => cb(null, uuidv4() + path.extname(file.originalname)),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    if (allowed.test(path.extname(file.originalname).toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

// GET /api/posts
router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 6));

    const totalCount = await Post.countDocuments();
    const totalPages = Math.max(1, Math.ceil(totalCount / limit));
    const currentPage = page > totalPages ? totalPages : page;
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * limit)
      .limit(limit);

    res.json({ posts, page: currentPage, totalPages, totalCount, limit });
  } catch (err) {
    if (typeof next === 'function') return next(err);
    return res.status(500).json({ message: err.message || 'Server error' });
  }
});

// POST /api/posts
router.post('/', authMiddleware, upload.single('image'), async (req, res, next) => {
  try {
    const { text } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : '';

    if (!text && !imageUrl)
      return res.status(400).json({ message: 'Post must have text or image' });

    const post = await Post.create({
      author: req.user.id,
      username: req.user.username,
      text: text || '',
      imageUrl,
    });
    res.status(201).json(post);
  } catch (err) {
    if (typeof next === 'function') return next(err);
    return res.status(500).json({ message: err.message || 'Server error' });
  }
});

// PUT /api/posts/:id/like
router.put('/:id/like', authMiddleware, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const username = req.user.username;
    const idx = post.likes.indexOf(username);
    if (idx === -1) {
      post.likes.push(username);
    } else {
      post.likes.splice(idx, 1);
    }
    await post.save();
    res.json({ likes: post.likes });
  } catch (err) {
    if (typeof next === 'function') return next(err);
    return res.status(500).json({ message: err.message || 'Server error' });
  }
});

// POST /api/posts/:id/comment
router.post('/:id/comment', authMiddleware, async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'Comment text required' });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    post.comments.push({ username: req.user.username, userId: req.user.id, text });
    await post.save();
    res.json({ comments: post.comments });
  } catch (err) {
    if (typeof next === 'function') return next(err);
    return res.status(500).json({ message: err.message || 'Server error' });
  }
});

// DELETE /api/posts/:id
router.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.author.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });
    await post.deleteOne();
    res.json({ message: 'Post deleted' });
  } catch (err) {
    if (typeof next === 'function') return next(err);
    return res.status(500).json({ message: err.message || 'Server error' });
  }
});

// Global error handler for this router
router.use((err, req, res, next) => {
  console.error('Posts route error:', err.message);
  res.status(500).json({ message: err.message });
});

module.exports = router;