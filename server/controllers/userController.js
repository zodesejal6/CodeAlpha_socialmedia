import fs from 'node:fs';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Follow from '../models/Follow.js';
import { publicAvatarPath, diskPathFor } from '../middleware/upload.js';

export async function getById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid user id' });
    }
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const [postCount, followerCount, followingCount, followedByMe] = await Promise.all([
      Post.countDocuments({ user: id }),
      Follow.countDocuments({ following: id }),
      Follow.countDocuments({ follower: id }),
      req.user && req.user.id !== id
        ? Follow.exists({ follower: req.user.id, following: id }).then(Boolean)
        : Promise.resolve(false),
    ]);

    res.json({
      user: {
        ...user.toPublicJSON(),
        postCount,
        followerCount,
        followingCount,
        followedByMe,
        isMe: req.user?.id === id,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function search(req, res, next) {
  try {
    const q = (req.query.q || '').trim();
    if (!q) return res.json({ users: [] });
    if (q.length > 30) return res.status(400).json({ error: 'Query too long' });

    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const users = await User.find({ username: new RegExp('^' + escaped, 'i') })
      .sort({ username: 1 })
      .limit(10)
      .lean();

    res.json({
      users: users.map((u) => ({
        id: u._id,
        username: u.username,
        bio: u.bio || '',
        avatarUrl: u.avatarUrl || '',
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (typeof req.body.bio === 'string') {
      const bio = req.body.bio.trim();
      if (bio.length > 280) return res.status(400).json({ error: 'bio max 280 chars' });
      user.bio = bio;
    }

    if (req.file) {
      const old = user.avatarUrl;
      user.avatarUrl = publicAvatarPath(req.file.filename);

      const oldDisk = diskPathFor(old);
      if (oldDisk) {
        fs.promises.unlink(oldDisk).catch(() => {});
      }
    }

    await user.save();
    res.json({ user: user.toPublicJSON() });
  } catch (err) {
    next(err);
  }
}
