import express from 'express';
import './common/lib/db/connections'
import {globalErrorHandler} from "./common/lib/error/global.error.handler";
import {correlationId} from "./common/lib/correlation/correlationId";
import cookieParser from "cookie-parser";
import {authRouter} from "./modules/auth/auth.route";
import {userRouter} from "./modules/user/user.route";
import {postRouter} from "./modules/post/post.route";
import {commentRouter} from "./modules/comment/comment.route";
import {notificationRouter} from "./modules/notification/notification.route";


export function createApp(){
    const app = express();
    app.use(express.json());
    app.use(correlationId);
    app.use(cookieParser());
    app.use('/auth', authRouter);
    app.use('/users', userRouter);
    app.use('/posts', postRouter);
    app.use('/comments', commentRouter);
    app.use('/notifications', notificationRouter);

    app.use(globalErrorHandler);
    return app;
}

// I still didn't apply Dependency Injection and couldn't use AWS service with no account so far
// I don't really know what else I've missed, but I will keep updating the project ASAP
