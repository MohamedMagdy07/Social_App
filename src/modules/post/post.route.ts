import {Router} from "express";
import {container} from "../../common/lib/di/container";
import {TOKENS} from "../../common/lib/di/tokens";
import type {PostController} from "./controller/post.controller";
import {authGuard} from "../../common/lib/auth/guard";
import {uploadAttachmentsMiddleware} from "../../common/lib/media/post.upload";

const postController = container.resolve<PostController>(TOKENS.PostController);

export const postRouter = Router();

postRouter.post("/create", authGuard, uploadAttachmentsMiddleware, postController.createPost);
postRouter.get("/getAll", postController.getAllPosts);
postRouter.get("/getMine", authGuard, postController.getMyPosts);
postRouter.get("/get/:id", postController.getPostById);
postRouter.patch("/update/:id", authGuard, postController.updatePost);
postRouter.delete("/delete/:id", authGuard, postController.deletePost);
