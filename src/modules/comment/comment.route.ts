import {Router} from "express";
import {container} from "../../common/lib/di/container";
import {TOKENS} from "../../common/lib/di/tokens";
import type {CommentController} from "./controller/comment.controller";
import {authGuard} from "../../common/lib/auth/guard";
import {uploadAttachmentsMiddleware} from "../../common/lib/media/comments.upload";

const commentController = container.resolve<CommentController>(TOKENS.CommentController);

export const commentRouter = Router();

commentRouter.post("/create", authGuard,uploadAttachmentsMiddleware, commentController.createComment);
commentRouter.get("/post/:postId", commentController.getCommentsByPost);
commentRouter.get("/getMine", authGuard, commentController.getMyComments);
commentRouter.patch("/update/:id", authGuard, commentController.updateComment);
commentRouter.delete("/delete/:id", authGuard, commentController.deleteComment);
