
import authRoutes from './auth/auth.routes.js';
import usersRoutes from './users/users.routes.js';
import groupsRoutes from './groups/groups.routes.js';
import chatRoutes from './chat/chat.routes.js';

import { registerPresenceSocket } from './presence/presence.socket.js';
import { registerChatSocket } from './chat/chat.socket.js';

export const moduleRoutes = [
  ['/auth', authRoutes],
  ['/users', usersRoutes],
  ['/groups', groupsRoutes],
  ['/messages', chatRoutes],
];

export const moduleSocketHandlers = [registerPresenceSocket, registerChatSocket];
