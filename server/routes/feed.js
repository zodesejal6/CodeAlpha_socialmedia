import express from 'express';
import { feed } from '../controllers/followController.js';
import requireAuth from '../middleware/auth.js';

const router = express.Router();

router.get('/', requireAuth, feed);

export default router;
