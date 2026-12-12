import {Types} from "mongoose";

export interface IFriendList {
    friendId: string|Types.ObjectId,
    createdAt:Date,
    userId: string | Types.ObjectId;

}

