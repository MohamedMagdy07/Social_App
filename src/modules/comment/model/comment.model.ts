import {model, Schema} from "mongoose";
import {IComment} from "../interfaces/comment.interface";

const commentSchema = new Schema<IComment>({
        content: {
            type: String,
            required: true,
            minlength: 5,
            maxlength: 500,
            trim: true
        },
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        postId: {
            type: Schema.Types.ObjectId,
            ref: 'Post',
            required: true,
        },
        parentId: {
            type: Schema.Types.ObjectId,
            ref: 'Comment',
            default: null,
        },
        isDeleted: {
            type: Boolean,
            default: false
        },
    },
    {
        timestamps: true,
        strict: true
    })

commentSchema.index({postId: 1, parentId: 1, createdAt: 1});
commentSchema.index({parentId: 1, createdAt: 1});

export const Comment = model<IComment>("Comment", commentSchema);
