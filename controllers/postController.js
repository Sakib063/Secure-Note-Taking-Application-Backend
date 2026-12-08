const mongoose = require('mongoose');
const Post = require('../models/Post');
const User = require('../models/User');

exports.listPosts = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip  = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      Post.find().skip(skip).limit(limit),
      Post.countDocuments(),
    ]);
    res.json({ total, page, limit, posts });
  } catch (err) {
    console.error(`[POSTS] listPosts failed — ${err.stack || err.message}`);
    res.status(500).json({ message: err.message });
  }
};

exports.createPost = async (req, res) => {
  try {
    const post = await Post.create({ ...req.body, userId: req.user._id });
    console.log(`[POSTS] Created post — id: ${post._id}, user: ${req.user._id}`);
    res.status(201).json(post);
  } catch (err) {
    console.error(`[POSTS] createPost failed — user: ${req.user?._id} — ${err.message}`);
    res.status(400).json({ message: err.message });
  }
};

exports.getUserPosts = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.params.userId);

    const result = await User.aggregate([
      { $match: { _id: userId } },
      {
        $lookup: {
          from: 'posts',
          localField: '_id',
          foreignField: 'userId',
          as: 'posts',
        },
      },
      {
        $project: { _id: 1, name: 1, email: 1, posts: 1 },
      },
    ]);

    if (!result.length) {
      console.warn(`[POSTS] getUserPosts — user not found, id: ${req.params.userId}`);
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(result[0]);
  } catch (err) {
    console.error(`[POSTS] getUserPosts aggregation failed — userId: ${req.params.userId} — ${err.stack || err.message}`);
    res.status(500).json({ message: err.message });
  }
};
