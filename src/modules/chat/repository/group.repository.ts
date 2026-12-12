import {QueryFilter} from "mongoose";
import {DBAbstract} from "../../../common/lib/db/db.abstract";
import {injectable} from "tsyringe";
import {Group} from "../model/group.model";
import {IGroup} from "../interface/group.interface";

@injectable()
export class GroupRepository extends DBAbstract<IGroup> {
    constructor() { super(Group); }

    async findDirectConversation(userId: string, recipientId: string) {
        return Group.findOne({type: "direct", users: {$all: [userId, recipientId], $size: 2}});
    }

    async getUserConversations(userId: string) {
        return Group.find({users: userId}).sort({updatedAt: -1});
    }

    async getUserGroups(userId: string) {
        return Group.find({users: userId, type: "group"}).sort({updatedAt: -1});
    }

    async getById(id: string) { return Group.findById(id); }

    async getOne(filter: QueryFilter<IGroup>) { return Group.findOne(filter); }
}
