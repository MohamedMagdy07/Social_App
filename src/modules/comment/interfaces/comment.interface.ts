import {Types} from "mongoose";

export interface IComment {
    content: string;
    userId:string|Types.ObjectId;
    parentCommentId:string|Types.ObjectId;
    isDeleted?: boolean;
}
