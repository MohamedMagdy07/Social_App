import {model, Schema, Types} from "mongoose";
import {INotification} from "../interfaces/notification.interface";

const notificationSchema = new Schema<INotification>({
    notification_id: {
        type: Schema.Types.ObjectId,
        default: () => new Types.ObjectId(),
        required: true,
        unique: true,
    },
    recipient_id: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },
    sender_id: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    type: {
        type: String,
        required: true,
        trim: true,
    },
    target_id: {
        type: Schema.Types.ObjectId,
        required: true,
    },
    is_read: {
        type: Boolean,
        required: true,
        default: false,
    },
}, {
    timestamps: true,
    versionKey: false,
    strict: true,
});

export const Notification = model<INotification>("Notification", notificationSchema);
