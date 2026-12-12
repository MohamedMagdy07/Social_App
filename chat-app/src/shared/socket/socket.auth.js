import { verifyToken } from '../middlewares/auth.middleware.js';

export function socketAuth(socket, next) {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error('UNAUTHORIZED'));

  try {
    socket.user = verifyToken(token);
    next();
  } catch {
    next(new Error('UNAUTHORIZED'));
  }
}
