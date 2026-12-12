import {Types} from "mongoose";

export interface IMessage {
    conversationId: string | Types.ObjectId;
    senderId: string | Types.ObjectId;
    content: string;
}
