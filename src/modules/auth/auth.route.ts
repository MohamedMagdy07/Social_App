import {Router} from "express";
import {container} from "../../common/lib/di/container";
import {TOKENS} from "../../common/lib/di/tokens";
import type {AuthController} from "./controller/auth.controller";
import {authGuard} from "../../common/lib/auth/guard";

const authController = container.resolve<AuthController>(TOKENS.AuthController);

export const authRouter = Router();


authRouter.post('/register', authController.register);
authRouter.patch('/login', authController.verifyAccount);
authRouter.post('/login', authController.login);
authRouter.post('/logout', authGuard, authController.logout);
authRouter.post('/refresh-token', authController.refreshToken);
authRouter.post('/send-otp', authController.sendOtp);
authRouter.post('/reset-password', authController.resetPassword);
