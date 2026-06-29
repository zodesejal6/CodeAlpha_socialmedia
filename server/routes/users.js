import express from 'express';
import { getById, search, updateMe } from '../controllers/userController.js';
import { follow, unfollow } from '../controllers/followController.js';
import { listByUser } from '../controllers/postController.js';
import requireAuth from '../middleware/auth.js';
import optionalAuth from '../middleware/optionalAuth.js';
import { avatarUpload } from '../middleware/upload.js';

const router = express.Router();

router.get('/', search);
router.put('/me', requireAuth, avatarUpload, updateMe);

router.get('/:id', optionalAuth, getById);
router.get('/:id/posts', optionalAuth, listByUser);
router.post('/:id/follow', requireAuth, follow);
router.delete('/:id/follow', requireAuth, unfollow);

export default router;
