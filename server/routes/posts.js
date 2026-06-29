import express from 'express';
import * as posts from '../controllers/postController.js';
import * as likes from '../controllers/likeController.js';
import * as comments from '../controllers/commentController.js';
import requireAuth from '../middleware/auth.js';
import optionalAuth from '../middleware/optionalAuth.js';

const router = express.Router();

router.get('/', optionalAuth, posts.listGlobal);
router.post('/', requireAuth, posts.create);
router.get('/:id', optionalAuth, posts.getOne);
router.delete('/:id', requireAuth, posts.remove);

router.post('/:id/like', requireAuth, likes.toggle);

router.get('/:id/comments', comments.list);
router.post('/:id/comments', requireAuth, comments.create);

export default router;
