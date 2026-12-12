import { Router } from 'express';
import { requireAuth } from '../../shared/middlewares/auth.middleware.js';
import * as groupsService from './groups.service.js';

const router = Router();
router.use(requireAuth);

router.get('/', (req, res) => res.json(groupsService.getUserGroups(req.user.id)));

export default router;
