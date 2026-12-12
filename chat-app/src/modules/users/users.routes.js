import { Router } from 'express';
import { requireAuth } from '../../shared/middlewares/auth.middleware.js';
import * as usersService from './users.service.js';

const router = Router();
router.use(requireAuth);

router.get('/me', (req, res) => res.json(usersService.getById(req.user.id)));
router.get('/friends', (req, res) => res.json(usersService.getFriends(req.user.id)));

export default router;
