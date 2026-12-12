import * as chatService from './chat.service.js';
import { areFriends } from '../users/users.service.js';
import { getUserGroups, isMember } from '../groups/groups.service.js';

export function registerChatSocket(io, socket) {
  const me = { id: socket.user.id, name: socket.user.name };

  getUserGroups(me.id).forEach((g) => socket.join(`group:${g.id}`));

  socket.on('private:send', ({ to, text } = {}, ack = () => {}) => {
    text = String(text || '').trim();
    if (!text) return ack({ ok: false, error: 'Empty message' });
    if (!areFriends(me.id, to)) return ack({ ok: false, error: 'Not your friend' });

    const message = chatService.saveMessage({ type: 'private', from: me, to, text });

    io.to(`user:${to}`).to(`user:${me.id}`).emit('private:message', message);
    ack({ ok: true, message });
  });

  socket.on('group:send', ({ groupId, text } = {}, ack = () => {}) => {
    text = String(text || '').trim();
    if (!text) return ack({ ok: false, error: 'Empty message' });
    if (!isMember(groupId, me.id)) return ack({ ok: false, error: 'Not a member' });

    const message = chatService.saveMessage({ type: 'group', from: me, to: groupId, text });
    io.to(`group:${groupId}`).emit('group:message', message);
    ack({ ok: true, message });
  });

  socket.on('typing', ({ to, groupId } = {}) => {
    if (groupId && isMember(groupId, me.id)) {
      socket.to(`group:${groupId}`).emit('typing', { from: me, groupId });
    } else if (to && areFriends(me.id, to)) {
      socket.to(`user:${to}`).emit('typing', { from: me });
    }
  });
}
