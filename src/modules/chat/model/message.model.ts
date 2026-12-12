import {model, Schema} from "mongoose";
import {IMessage} from "../interface/message.interface";

const messageSchema = new Schema<IMessage>({
    conversationId: {type: Schema.Types.ObjectId, ref: "Group", required: true, index: true},
    senderId: {type: Schema.Types.ObjectId, ref: "User", required: true},
    content: {type: String, required: true, trim: true, minlength: 1, maxlength: 5000},
}, {timestamps: true, strict: true});


export const Message = model<IMessage>("Message", messageSchema);
