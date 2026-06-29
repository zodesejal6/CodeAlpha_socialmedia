import mongoose from 'mongoose';
import Post from '../models/Post.js';
import Like from '../models/Like.js';
import Notification from '../models/Notification.js';
import { notify } from '../lib/notify.js';

export async function toggle(req, res, next) {
  try {
    const { id: postId } = req.params;
    if (!mongoose.isValidObjectId(postId)) {
      return res.status(400).json({ error: 'Invalid post id' });
    }

    const post = await Post.findById(postId).select('_id user');
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const existing = await Like.findOne({ user: req.user.id, post: postId });
    let liked;

    if (existing) {
      await existing.deleteOne();
      liked = false;
      await Notification.deleteOne({
        user: post.user,
        actor: req.user.id,
        type: 'like',
        post: postId,
      });
    } else {
      try {
        await Like.create({ user: req.user.id, post: postId });
        liked = true;
        await notify({
          user: post.user,
          actor: req.user.id,
          type: 'like',
          post: postId,
        });
      } catch (err) {
        if (err.code !== 11000) throw err;
        liked = true;
      }
    }

    const likeCount = await Like.countDocuments({ post: postId });
    res.json({ liked, likeCount });
  } catch (err) {
    next(err);
  }
}
