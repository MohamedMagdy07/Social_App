import {AppError} from "../../common/pkg/error/error";

export const conversationNotFound = new AppError("Conversation not found", 404);
export const notConversationMember = new AppError("You are not a member of this conversation", 403);
