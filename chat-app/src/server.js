import http from 'node:http';
import { createApp } from './app.js';
import { initSocket } from './shared/socket/index.js';
import { moduleSocketHandlers } from './modules/index.js';
import { config } from './config/index.js';

const app = createApp();

const httpServer = http.createServer(app);
initSocket(httpServer, moduleSocketHandlers);

httpServer.listen(config.port, () => {
  console.log(`Server + Socket.IO running on http://localhost:${config.port}`);
});
