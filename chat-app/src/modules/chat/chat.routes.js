import { Router } from 'express';
import { requireAuth } from '../../shared/middlewares/auth.middleware.js';
import * as chatService from './chat.service.js';
import { areFriends } from '../users/users.service.js';
import { isMember } from '../groups/groups.service.js';

const router = Router();
router.use(requireAuth);

router.get('/private/:friendId', (req, res) => {
  const { friendId } = req.params;
  if (!areFriends(req.user.id, friendId)) return res.status(403).json({ message: 'Not your friend' });
  res.json(chatService.getHistory(chatService.privateConversationId(req.user.id, friendId)));
});

router.get('/group/:groupId', (req, res) => {
  const { groupId } = req.params;
  if (!isMember(groupId, req.user.id)) return res.status(403).json({ message: 'Not a member' });
  res.json(chatService.getHistory(chatService.groupConversationId(groupId)));
});

export default router;
