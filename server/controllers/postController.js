import mongoose from 'mongoose';
import Post from '../models/Post.js';
import Like from '../models/Like.js';
import Comment from '../models/Comment.js';
import { serializePosts } from '../lib/postSerializer.js';

const PAGE_SIZE = 20;
const MAX_PAGE = 50;

function parsePagination(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(MAX_PAGE, Math.max(1, parseInt(query.limit, 10) || PAGE_SIZE));
  return { page, limit, skip: (page - 1) * limit };
}

export async function create(req, res, next) {
  try {
    const content = (req.body?.content || '').trim();
    if (!content) return res.status(400).json({ error: 'content is required' });
    if (content.length > 280) return res.status(400).json({ error: 'content max 280 chars' });

    const post = await Post.create({ user: req.user.id, content });
    await post.populate('user', 'username avatarUrl');

    const [serialized] = await serializePosts([post], req.user.id);
    res.status(201).json({ post: serialized });
  } catch (err) {
    next(err);
  }
}

export async function listGlobal(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'username avatarUrl')
      .lean();
    const serialized = await serializePosts(posts, req.user?.id);
    res.json({ posts: serialized, page, limit });
  } catch (err) {
    next(err);
  }
}

export async function listByUser(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid user id' });
    const { page, limit, skip } = parsePagination(req.query);
    const posts = await Post.find({ user: id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'username avatarUrl')
      .lean();
    const serialized = await serializePosts(posts, req.user?.id);
    res.json({ posts: serialized, page, limit });
  } catch (err) {
    next(err);
  }
}

export async function getOne(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid post id' });
    const post = await Post.findById(id).populate('user', 'username avatarUrl').lean();
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const [serialized] = await serializePosts([post], req.user?.id);
    res.json({ post: serialized });
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid post id' });
    const post = await Post.findById(id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.user.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not your post' });
    }
    await Promise.all([
      post.deleteOne(),
      Like.deleteMany({ post: id }),
      Comment.deleteMany({ post: id }),
    ]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}
