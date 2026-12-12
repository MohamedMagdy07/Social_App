import {Router} from "express";
import {container} from "../../common/lib/di/container";
import {TOKENS} from "../../common/lib/di/tokens";
import type {AuthController} from "./controller/auth.controller";
import {authGuard} from "../../common/lib/auth/guard";
import {validate} from "../../common/lib/validation/validate";
import {LoginSchema, RegisterSchema, ResetPasswordSchema, SendOTPSchema, VerifyAccountSchema} from "./dto";

const authController = container.resolve<AuthController>(TOKENS.AuthController);

export const authRouter = Router();


authRouter.post('/register', validate(RegisterSchema), authController.register);
authRouter.patch('/login', validate(VerifyAccountSchema), authController.verifyAccount);
authRouter.post('/login', validate(LoginSchema), authController.login);
authRouter.post('/logout', authGuard, authController.logout);
authRouter.post('/refresh-token', authController.refreshToken);
authRouter.post('/send-otp', validate(SendOTPSchema), authController.sendOtp);
authRouter.post('/reset-password', validate(ResetPasswordSchema), authController.resetPassword);
