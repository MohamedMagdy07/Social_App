import {model, Schema} from "mongoose";
import {INotification} from "../interface/notification.interface";

const notificationSchema = new Schema<INotification>({
    recipientId: {type: Schema.Types.ObjectId, ref: "User", required: true},
    senderId: {type: Schema.Types.ObjectId, ref: "User", required: true},
    commentId: {type: Schema.Types.ObjectId, ref: "Comment", required: true},
    postId: {type: Schema.Types.ObjectId, ref: "Post", required: true},
    type: {type: String, enum: ["comment", "reply"], required: true},
    content: {type: String, required: true, maxlength: 500},
    isSeen: {type: Boolean, default: false},
}, {timestamps: true, strict: true});

notificationSchema.index({recipientId: 1, isSeen: 1, createdAt: -1});
notificationSchema.index({commentId: 1});

export const Notification = model<INotification>("Notification", notificationSchema);
