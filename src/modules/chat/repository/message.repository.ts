import {DBAbstract} from "../../../common/lib/db/db.abstract";
import {injectable} from "tsyringe";
import {Message} from "../model/message.model";
import {IMessage} from "../interface/message.interface";

@injectable()
export class MessageRepository extends DBAbstract<IMessage> {
    constructor() { super(Message); }

    async createPopulated(data: Partial<IMessage>) {
        const message = await Message.create(data);
        return Message.findById(message._id).populate("senderId", "userName profilePicPath").orFail();
    }

    async getConversationMessages(conversationId: string, skip = 0, limit = 50) {
        return Message.find({conversationId})
            .sort({createdAt: -1})
            .skip(skip)
            .limit(limit)
            .populate("senderId", "userName profilePicPath")
            .then(messages => messages.reverse());
    }
}
