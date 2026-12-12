import {Types} from "mongoose";

export interface IPost {
    content: string;
    userId: string|Types.ObjectId;
    isDeleted?: boolean;
}
