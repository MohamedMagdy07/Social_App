import * as presence from './presence.service.js';
import { friendships } from '../../shared/db/memory.db.js';

function notifyFriends(io, userId, event) {
  (friendships[userId] || []).forEach((friendId) => {
    io.to(`user:${friendId}`).emit(event, { userId });
  });
}

export function registerPresenceSocket(io, socket) {
  const userId = socket.user.id;

  if (presence.addConnection(userId)) {
    notifyFriends(io, userId, 'presence:online');
  }

  socket.on('disconnect', () => {
    if (presence.removeConnection(userId)) {
      notifyFriends(io, userId, 'presence:offline');
    }
  });
}
