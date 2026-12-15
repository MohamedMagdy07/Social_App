import {Types} from "mongoose";

export interface IComment {
    content: string;
    userId:string|Types.ObjectId;
    postId: string | Types.ObjectId;
    parentId?: string | Types.ObjectId | null;
    isDeleted?: boolean;
}
