import {inject, injectable} from "tsyringe";
import {randomUUID} from "node:crypto";
import {TOKENS} from "../../../common/lib/di/tokens";
import {AppError} from "../../../common/pkg/error/error";
import {CreateGroupDTO, SendMessageDTO} from "../dto/chat.dto";
import {conversationNotFound, notConversationMember} from "../error";
import {GroupRepository} from "../repository/group.repository";
import {MessageRepository} from "../repository/message.repository";
import {Types} from "mongoose";
import {UserService} from "../../user/service/user.service";

@injectable()
export class ChatService {
    constructor(
        @inject(TOKENS.GroupRepository) private readonly groupRepository: GroupRepository,
        @inject(TOKENS.MessageRepository) private readonly messageRepository: MessageRepository,
        @inject(TOKENS.UserService) private readonly userService: UserService,
    ) {}

    async createGroup(userId: string, data: CreateGroupDTO) {
        const users = [...new Set([...data.users, userId])];
        if (users.length < 2) throw new AppError("A group must include at least one other user", 400);
        if (users.some(id => !Types.ObjectId.isValid(id))) throw new AppError("Invalid user ID", 400);
        await Promise.all(users.map(id => this.userService.getUser(id)));
        return this.groupRepository.create({name: data.name, type: "group", users, roomId: randomUUID()});
    }

    async getConversations(userId: string) {
        return this.groupRepository.getUserConversations(userId);
    }

    async getGroups(userId: string) {
        return this.groupRepository.getUserGroups(userId);
    }

    async sendDM(userId: string, recipientId: string, data: SendMessageDTO) {
        if (userId === recipientId) throw new AppError("Cannot send a message to yourself", 400);
        if (!await this.userService.canSendDirectMessage(userId, recipientId)) {
            throw new AppError("Direct messages are only available between friends", 403);
        }
        let conversation = await this.groupRepository.findDirectConversation(userId, recipientId);
        if (!conversation) {
            conversation = await this.groupRepository.create({
                type: "direct",
                users: [userId, recipientId],
                roomId: randomUUID(),
            });
        }
        const message = await this.messageRepository.createPopulated({conversationId: conversation._id, senderId: userId, content: data.content});
        return this.toClientMessage(message, "private", recipientId);
    }

    async sendGroupMessage(userId: string, conversationId: string, data: SendMessageDTO) {
        const conversation = await this.getConversationForMember(conversationId, userId);
        if (conversation.type !== "group") throw new AppError("Conversation is not a group chat", 400);
        const message = await this.messageRepository.createPopulated({conversationId, senderId: userId, content: data.content});
        return this.toClientMessage(message, "group", conversationId);
    }

    async getMessages(userId: string, conversationId: string, skip = 0, limit = 50) {
        const conversation = await this.getConversationForMember(conversationId, userId);
        const messages = await this.messageRepository.getConversationMessages(conversationId, skip, limit);
        return messages.map(message => this.toClientMessage(message, conversation.type === "group" ? "group" : "private", conversation.type === "group"
            ? conversationId
            : conversation.users.find(id => id.toString() !== userId)!.toString()));
    }

    async getDM(userId: string, recipientId: string, skip = 0, limit = 50) {
        if (userId === recipientId) throw new AppError("Cannot open a conversation with yourself", 400);
        if (!await this.userService.canSendDirectMessage(userId, recipientId)) {
            throw new AppError("Direct messages are only available between friends", 403);
        }
        const conversation = await this.groupRepository.findDirectConversation(userId, recipientId);
        if (!conversation) return [];
        return this.getMessages(userId, conversation._id.toString(), skip, limit);
    }

    async sendMessageFromSocket(userId: string, recipientId: string, text: string) {
        return this.sendDM(userId, recipientId, {content: text});
    }

    async sendGroupMessageFromSocket(userId: string, groupId: string, text: string) {
        return this.sendGroupMessage(userId, groupId, {content: text});
    }

    async joinableGroups(userId: string) {
        return this.groupRepository.getUserGroups(userId);
    }

    async canJoinGroup(userId: string, groupId: string) {
        if (!Types.ObjectId.isValid(groupId)) return false;
        const group = await this.groupRepository.getById(groupId);
        return Boolean(group && group.type === "group" && group.users.some(id => id.toString() === userId));
    }

    private async getConversationForMember(conversationId: string, userId: string) {
        if (!Types.ObjectId.isValid(conversationId)) throw conversationNotFound;
        const conversation = await this.groupRepository.getById(conversationId);
        if (!conversation) throw conversationNotFound;
        if (!conversation.users.some(id => id.toString() === userId)) throw notConversationMember;
        return conversation;
    }

    private toClientMessage(message: any, type: "private" | "group", to: string) {
        const sender = message.senderId;
        return {
            _id: message._id.toString(),
            conversationId: message.conversationId.toString(),
            type,
            from: {
                _id: sender._id.toString(),
                userName: sender.userName,
                profilePicPath: sender.profilePicPath,
            },
            to,
            text: message.content,
            createdAt: message.createdAt,
        };
    }
}
