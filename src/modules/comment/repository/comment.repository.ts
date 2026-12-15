import {Comment} from "../model/comment.model";
import {IComment} from "../interfaces/comment.interface";
import {QueryFilter} from "mongoose";
import {DBAbstract} from "../../../common/lib/db/db.abstract";
import {injectable} from "tsyringe";

@injectable()
export class CommentRepository extends DBAbstract<IComment> {

    constructor() {
        super(Comment);
    }

    async getMainCommentsByPost(postId: string) {
        return Comment.find({postId, parentId: null, isDeleted: false}).sort({createdAt: 1});
    }

    async getRepliesByParentIds(parentIds: string[]) {
        return Comment.find({parentId: {$in: parentIds}, isDeleted: false}).sort({createdAt: 1});
    }

    async getCommentsByUser(userId: string) {
        return await Comment.find({userId, isDeleted: false});
    }

    async getCommentIdsByPost(postId: string) {
        const comments = await Comment.find({postId}).select("_id");
        return comments.map(comment => comment._id.toString());
    }

    async getOne(filter: QueryFilter<IComment>) {
        return await Comment.findOne(filter);
    }

    async findCommentById(id: string) {
        return await Comment.findOne({_id: id, isDeleted: false});
    }

    async updateComment(filter: QueryFilter<IComment>, data: Partial<IComment>) {
        return Comment.findOneAndUpdate(filter, {$set: data}, {new: true, runValidators: true});
    }

    async deleteThread(commentIds: string[]) {
        return Comment.deleteMany({_id: {$in: commentIds}});
    }

    async deleteOne(id: string) {
        return Comment.deleteOne({_id: id});
    }

}

