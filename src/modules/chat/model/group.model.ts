import {model, Schema} from "mongoose";
import {IGroup} from "../interface/group.interface";

const groupSchema = new Schema<IGroup>({
    name: {type: String, trim: true, maxlength: 100},
    type: {type: String, enum: ["direct", "group"], required: true, default: "group"},
    users: [{type: Schema.Types.ObjectId, ref: "User", required: true}],
    roomId: {type: String, required: true, unique: true},
}, {timestamps: true, strict: true});


export const Group = model<IGroup>("Group", groupSchema);
