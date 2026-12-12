import {Router} from 'express';
import {container} from "../../common/lib/di/container";
import {TOKENS} from "../../common/lib/di/tokens";
import type {UserController} from "./controller/user.controller";
import {withCache} from "../../common/lib/cache/withCache";
import {authGuard} from "../../common/lib/auth/guard";
import {uploadSingle} from "../../common/pkg/media/multer";

const userController = container.resolve<UserController>(TOKENS.UserController);

export const userRouter = Router()

userRouter.get('/me', authGuard, userController.getMe);
userRouter.get('/friends', authGuard, userController.getFriends);
userRouter.get('/getAllUsers', authGuard, withCache(300), userController.getAllUsers);
userRouter.post('/upload-profile-pic',authGuard,uploadSingle("profilePic"), userController.uploadProfilePic);
