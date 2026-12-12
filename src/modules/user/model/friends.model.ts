import {model, Schema} from 'mongoose';
import {IFriendList} from "../interfaces/friendlist.interface";

const friendSchema = new Schema<IFriendList>({
        userId: {type: Schema.Types.ObjectId, ref: 'User', required: true},
        friendId: {type: Schema.Types.ObjectId, ref: 'User', required: true},
    },
    {
        timestamps: {
            updatedAt:false,
            createdAt:true,
        },
        strict: true
    })

export const Friend = model<IFriendList>('Friend', friendSchema);