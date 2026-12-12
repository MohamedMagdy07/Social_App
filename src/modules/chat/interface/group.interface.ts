import {Types} from "mongoose";

export type ConversationType = "direct" | "group";

export interface IGroup {
    name?: string;
    type: ConversationType;
    users: Array<string | Types.ObjectId>;
    roomId: string;
}
