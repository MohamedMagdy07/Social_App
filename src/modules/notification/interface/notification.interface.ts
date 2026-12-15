import {Types} from "mongoose";

export type NotificationType = "comment" | "reply";

export interface INotification {
    recipientId: string | Types.ObjectId;
    senderId: string | Types.ObjectId;
    commentId: string | Types.ObjectId;
    postId: string | Types.ObjectId;
    type: NotificationType;
    content: string;
    isSeen: boolean;
}
