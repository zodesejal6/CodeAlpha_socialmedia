import mongoose from 'mongoose';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import { notify } from '../lib/notify.js';

export async function create(req, res, next) {
  try {
    const { id: postId } = req.params;
    if (!mongoose.isValidObjectId(postId)) {
      return res.status(400).json({ error: 'Invalid post id' });
    }

    const content = (req.body?.content || '').trim();
    if (!content) return res.status(400).json({ error: 'content is required' });
    if (content.length > 280) return res.status(400).json({ error: 'content max 280 chars' });

    const post = await Post.findById(postId).select('_id user');
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const comment = await Comment.create({ user: req.user.id, post: postId, content });
    await comment.populate('user', 'username avatarUrl');

    await notify({
      user: post.user,
      actor: req.user.id,
      type: 'comment',
      post: postId,
    });

    res.status(201).json({ comment: serialize(comment) });
  } catch (err) {
    next(err);
  }
}

export async function list(req, res, next) {
  try {
    const { id: postId } = req.params;
    if (!mongoose.isValidObjectId(postId)) {
      return res.status(400).json({ error: 'Invalid post id' });
    }
    const comments = await Comment.find({ post: postId })
      .sort({ createdAt: 1 })
      .populate('user', 'username avatarUrl')
      .lean();
    res.json({ comments: comments.map(serialize) });
  } catch (err) {
    next(err);
  }
}

function serialize(c) {
  const author = c.user && typeof c.user === 'object' ? c.user : null;
  return {
    id: c._id,
    content: c.content,
    createdAt: c.createdAt,
    author: author
      ? { id: author._id, username: author.username, avatarUrl: author.avatarUrl || '' }
      : { id: c.user, username: '[deleted]', avatarUrl: '' },
  };
}
