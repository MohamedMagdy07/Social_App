import {Router} from 'express';
import UserController from "./controller/user.controller";
import {withCache} from "../../common/lib/cache/withCache";
import {authGuard} from "../../common/lib/auth/guard";
import {uploadSingle} from "../../common/pkg/media/multer";

export const userRouter = Router()

userRouter.get('/getAllUsers', withCache(300), UserController.getAllUsers);
userRouter.post('/upload-profile-pic',authGuard,uploadSingle("profilePic"), UserController.uploadProfilePic);
