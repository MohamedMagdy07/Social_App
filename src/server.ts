import "reflect-metadata";
import http from "http";
import {createApp} from "./app";
import mongoose from "mongoose";
import {env} from "./common/lib/config/env";
import {logger} from "./common/pkg/logger/logger";
import {container} from "./common/lib/di/container";
import {TOKENS} from "./common/lib/di/tokens";
import type {ICacheProvider} from "./common/pkg/cache/cache.interfaces";
import {initSocket} from "./common/lib/socket-io/socket.io";
import {getIO} from "./common/lib/socket-io/socket.io";

const app = createApp();
const server = http.createServer(app);
initSocket(server);
server.listen(env.app_port, () => {
    logger.info(`Server started on port ${env.app_port}`);
});

let isShuttingDown = false;

async function shutdown() {
    if (isShuttingDown) return;
    isShuttingDown = true;
    logger.info(`Shutting down...`);

    setTimeout(() => {
        logger.error("Forcing shutdown due to hung connections.");
        process.exit(1);
    }, 3000).unref();

    getIO().close(async () => {
        await Promise.allSettled([
            mongoose.connection.close(),
            container.resolve<ICacheProvider>(TOKENS.CacheProvider).close(),
        ]);
        process.exit(0);
    });
}

process.on('SIGINT', shutdown);

process.on('SIGTERM', shutdown);
