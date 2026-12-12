import {Router} from "express";
import {container} from "../../common/lib/di/container";
import {TOKENS} from "../../common/lib/di/tokens";
import type {PostController} from "./controller/post.controller";
import {authGuard} from "../../common/lib/auth/guard";
import {uploadAttachmentsMiddleware} from "../../common/lib/media/post.upload";
import {validate} from "../../common/lib/validation/validate";
import {CreatePostSchema, UpdatePostSchema} from "./dto";

const postController = container.resolve<PostController>(TOKENS.PostController);

export const postRouter = Router();

postRouter.post("/create", authGuard, uploadAttachmentsMiddleware, validate(CreatePostSchema), postController.createPost);
postRouter.get("/getAll", postController.getAllPosts);
postRouter.get("/getMine", authGuard, postController.getMyPosts);
postRouter.get("/get/:id", postController.getPostById);
postRouter.patch("/update/:id", authGuard, validate(UpdatePostSchema), postController.updatePost);
postRouter.delete("/delete/:id", authGuard, postController.deletePost);
