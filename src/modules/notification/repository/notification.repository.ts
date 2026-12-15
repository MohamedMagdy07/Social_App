import {injectable} from "tsyringe";
import {DBAbstract} from "../../../common/lib/db/db.abstract";
import {INotification} from "../interface/notification.interface";
import {Notification} from "../model/notification.model";

@injectable()
export class NotificationRepository extends DBAbstract<INotification> {
    constructor() { super(Notification); }

    async getForUser(userId: string) {
        return Notification.find({recipientId: userId})
            .sort({createdAt: -1})
            .populate("senderId", "userName profilePicPath");
    }

    async countUnseen(userId: string) {
        return Notification.countDocuments({recipientId: userId, isSeen: false});
    }

    async markSeen(id: string, userId: string) {
        return Notification.findOneAndUpdate(
            {_id: id, recipientId: userId},
            {$set: {isSeen: true}},
            {new: true},
        );
    }

    async markAllSeen(userId: string) {
        return Notification.updateMany({recipientId: userId, isSeen: false}, {$set: {isSeen: true}});
    }

    async deleteOwned(id: string, userId: string) {
        return Notification.findOneAndDelete({_id: id, recipientId: userId});
    }

    async deleteForComments(commentIds: string[]) {
        return Notification.deleteMany({commentId: {$in: commentIds}});
    }
}
