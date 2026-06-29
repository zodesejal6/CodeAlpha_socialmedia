import express from 'express';
import * as ctrl from '../controllers/notificationController.js';
import requireAuth from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', ctrl.list);
router.get('/unread-count', ctrl.unreadCount);
router.patch('/read-all', ctrl.markAllRead);
router.patch('/:id/read', ctrl.markRead);

export default router;
