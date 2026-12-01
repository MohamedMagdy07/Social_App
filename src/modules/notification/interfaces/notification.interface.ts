import {Types} from "mongoose";

export interface INotification {
    notification_id: Types.ObjectId;
    recipient_id: Types.ObjectId;
    sender_id: Types.ObjectId;
    type: string;
    target_id: Types.ObjectId;
    is_read: boolean;
    created_at: Date;
    updated_at: Date;
}
