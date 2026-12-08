const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { listPosts, createPost, getUserPosts } = require('../controllers/postController');

router.get('/', listPosts);

router.get('/user/:userId', getUserPosts);

router.post('/', protect, createPost);

module.exports = router;
