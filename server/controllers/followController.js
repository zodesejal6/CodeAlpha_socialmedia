import mongoose from 'mongoose';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Follow from '../models/Follow.js';
import Notification from '../models/Notification.js';
import { notify } from '../lib/notify.js';
import { serializePosts } from '../lib/postSerializer.js';

const PAGE_SIZE = 20;
const MAX_PAGE = 50;

function parsePagination(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(MAX_PAGE, Math.max(1, parseInt(query.limit, 10) || PAGE_SIZE));
  return { page, limit, skip: (page - 1) * limit };
}

export async function follow(req, res, next) {
  try {
    const { id: targetId } = req.params;
    if (!mongoose.isValidObjectId(targetId)) {
      return res.status(400).json({ error: 'Invalid user id' });
    }
    if (targetId === req.user.id) {
      return res.status(400).json({ error: "You can't follow yourself" });
    }
    const target = await User.findById(targetId).select('_id');
    if (!target) return res.status(404).json({ error: 'User not found' });

    try {
      await Follow.create({ follower: req.user.id, following: targetId });
      await notify({ user: targetId, actor: req.user.id, type: 'follow' });
    } catch (err) {
      if (err.code !== 11000) throw err;
    }
    res.json({ following: true });
  } catch (err) {
    next(err);
  }
}

export async function unfollow(req, res, next) {
  try {
    const { id: targetId } = req.params;
    if (!mongoose.isValidObjectId(targetId)) {
      return res.status(400).json({ error: 'Invalid user id' });
    }
    await Follow.deleteOne({ follower: req.user.id, following: targetId });
    await Notification.deleteOne({
      user: targetId,
      actor: req.user.id,
      type: 'follow',
    });
    res.json({ following: false });
  } catch (err) {
    next(err);
  }
}

export async function feed(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query);

    const follows = await Follow.find({ follower: req.user.id }).select('following').lean();
    const followingIds = follows.map((f) => f.following);
    followingIds.push(new mongoose.Types.ObjectId(req.user.id));

    const posts = await Post.find({ user: { $in: followingIds } })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'username avatarUrl')
      .lean();
    const serialized = await serializePosts(posts, req.user.id);
    res.json({ posts: serialized, page, limit });
  } catch (err) {
    next(err);
  }
}
