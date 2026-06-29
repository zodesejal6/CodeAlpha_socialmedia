import Notification from '../models/Notification.js';

export async function notify({ user, actor, type, post }) {
  if (!user || !actor) return;
  if (user.toString() === actor.toString()) return;
  try {
    await Notification.create({ user, actor, type, post });
  } catch (err) {
    console.error('Failed to create notification:', err.message);
  }
}
