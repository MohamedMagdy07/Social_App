import {Router} from "express";
import {container} from "../../common/lib/di/container";
import {TOKENS} from "../../common/lib/di/tokens";
import {authGuard} from "../../common/lib/auth/guard";
import type {ChatController} from "./controller/chat.controller";
import {validate} from "../../common/lib/validation/validate";
import {CreateGroupSchema, SendMessageSchema} from "./dto/chat.dto";

const chatController = container.resolve<ChatController>(TOKENS.ChatController);

export const chatRouter = Router();

chatRouter.use(authGuard);
chatRouter.post("/groups", validate(CreateGroupSchema), chatController.createGroup);
chatRouter.get("/groups", chatController.getGroups);
chatRouter.get("/groups/:groupId/messages", chatController.getGroupMessages);
chatRouter.get("/direct/:userId/messages", chatController.getDirectMessages);
chatRouter.get("/conversations", chatController.getConversations);
chatRouter.post("/direct/:userId/messages", validate(SendMessageSchema), chatController.sendDirectMessage);
chatRouter.post("/groups/:groupId/messages", validate(SendMessageSchema), chatController.sendGroupMessage);
chatRouter.get("/conversations/:conversationId/messages", chatController.getMessages);
