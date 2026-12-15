import express from 'express';
import path from "node:path";
import {fileURLToPath} from "node:url";
import './common/lib/db/connections'
import {globalErrorHandler} from "./common/lib/error/global.error.handler";
import {correlationId} from "./common/lib/correlation/correlationId";
import cookieParser from "cookie-parser";
import {authRouter} from "./modules/auth/auth.route";
import {userRouter} from "./modules/user/user.route";
import {postRouter} from "./modules/post/post.route";
import {commentRouter} from "./modules/comment/comment.route";
import {chatRouter} from "./modules/chat/routes";
import {notificationRouter} from "./modules/notification/notification.route";
import {graphqlHandler} from "./modules/graphql";


export function createApp(){
    const app = express();
    const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
    app.use(express.json());
    app.use(correlationId);
    app.use(cookieParser());
    app.use('/auth', authRouter);
    app.use('/users', userRouter);
    app.use('/posts', postRouter);
    app.use('/comments', commentRouter);
    app.use('/chat', chatRouter);
    app.use('/notifications', notificationRouter);
    app.all('/graphql', graphqlHandler);

    app.use(express.static(path.join(projectRoot, "chat-app", "public")));

    app.use(globalErrorHandler);
    return app;
}
// I tried to apply and optimize every thing that I could remember we did
// I will keep updating and checkin the assignment for points I didn't handle yet.
// Sorry if I couldn't make it in time I will keep going on sooner than later