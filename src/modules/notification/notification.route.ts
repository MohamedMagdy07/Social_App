import {Router} from "express";
import {container} from "../../common/lib/di/container";
import {TOKENS} from "../../common/lib/di/tokens";
import {authGuard} from "../../common/lib/auth/guard";
import {NotificationController} from "./controller/notification.controller";

const controller = container.resolve<NotificationController>(TOKENS.NotificationController);

export const notificationRouter = Router();
notificationRouter.use(authGuard);
notificationRouter.get("/", controller.getMine);
notificationRouter.patch("/seen", controller.markAllSeen);
notificationRouter.patch("/:id/seen", controller.markSeen);
notificationRouter.delete("/:id", controller.deleteMine);
