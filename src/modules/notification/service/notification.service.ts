import {inject, injectable} from "tsyringe";
import {TOKENS} from "../../../common/lib/di/tokens";
import {AppError} from "../../../common/pkg/error/error";
import {NotificationType} from "../interface/notification.interface";
import {NotificationRepository} from "../repository/notification.repository";
import {emitToUser} from "../../../common/lib/socket-io/socket.io";

@injectable()
export class NotificationService {
    constructor(@inject(TOKENS.NotificationRepository) private readonly notificationRepository: NotificationRepository) {}

    async createForComment(data: {
        recipientId: string;
        senderId: string;
        commentId: string;
        postId: string;
        type: NotificationType;
        content: string;
    }) {
        if (data.recipientId === data.senderId) return null;
        const notification = await this.notificationRepository.create({...data, isSeen: false});
        const unreadCount = await this.notificationRepository.countUnseen(data.recipientId);
        emitToUser(data.recipientId, "notification:new", {notification, unreadCount});
        return notification;
    }

    async getForUser(userId: string) {
        const [notifications, unreadCount] = await Promise.all([
            this.notificationRepository.getForUser(userId),
            this.notificationRepository.countUnseen(userId),
        ]);
        return {notifications, unreadCount};
    }

    async markSeen(id: string, userId: string) {
        const notification = await this.notificationRepository.markSeen(id, userId);
        if (!notification) throw new AppError("Notification not found", 404);
        return notification;
    }

    async markAllSeen(userId: string) {
        const result = await this.notificationRepository.markAllSeen(userId);
        return {modifiedCount: result.modifiedCount};
    }

    async delete(id: string, userId: string) {
        const notification = await this.notificationRepository.deleteOwned(id, userId);
        if (!notification) throw new AppError("Notification not found", 404);
        return notification;
    }

    async deleteForComments(commentIds: string[]) {
        if (commentIds.length === 0) return;
        await this.notificationRepository.deleteForComments(commentIds);
    }
}
