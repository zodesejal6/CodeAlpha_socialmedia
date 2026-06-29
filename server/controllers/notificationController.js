import mongoose from 'mongoose';
import Notification from '../models/Notification.js';

function serialize(n) {
  const actor = n.actor && typeof n.actor === 'object' ? n.actor : null;
  return {
    id: n._id,
    type: n.type,
    read: n.read,
    createdAt: n.createdAt,
    post: n.post || null,
    actor: actor
      ? { id: actor._id, username: actor.username, avatarUrl: actor.avatarUrl || '' }
      : null,
  };
}

export async function list(req, res, next) {
  try {
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const notifications = await Notification.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('actor', 'username avatarUrl')
      .lean();
    const unreadCount = await Notification.countDocuments({ user: req.user.id, read: false });
    res.json({ notifications: notifications.map(serialize), unreadCount });
  } catch (err) {
    next(err);
  }
}

export async function unreadCount(req, res, next) {
  try {
    const count = await Notification.countDocuments({ user: req.user.id, read: false });
    res.json({ count });
  } catch (err) {
    next(err);
  }
}

export async function markRead(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid notification id' });
    }
    await Notification.updateOne(
      { _id: id, user: req.user.id },
      { $set: { read: true } }
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function markAllRead(req, res, next) {
  try {
    await Notification.updateMany(
      { user: req.user.id, read: false },
      { $set: { read: true } }
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}
