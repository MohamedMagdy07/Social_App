import { Server } from 'socket.io';
import { config } from '../../config/index.js';
import { socketAuth } from './socket.auth.js';

let io = null;

export function initSocket(httpServer, moduleHandlers = []) {
  io = new Server(httpServer, {
    cors: { origin: config.clientOrigin },
  });

  io.use(socketAuth);

  io.on('connection', (socket) => {
    socket.join(`user:${socket.user.id}`);

    moduleHandlers.forEach((register) => register(io, socket));
  });

  return io;
}

export function getIO() {
  if (!io) throw new Error('Socket.IO not initialised. Call initSocket() first.');
  return io;
}
