import { users, friendships } from '../../shared/db/memory.db.js';
import { isOnline } from '../presence/presence.service.js';

const toPublic = ({ password, email, ...u }) => u;

export function getById(id) {
  const user = users.find((u) => u.id === id);
  return user ? toPublic(user) : null;
}

export function getFriends(userId) {
  return (friendships[userId] || [])
    .map(getById)
    .filter(Boolean)
    .map((f) => ({ ...f, online: isOnline(f.id) }));
}

export function areFriends(a, b) {
  return (friendships[a] || []).includes(b);
}
