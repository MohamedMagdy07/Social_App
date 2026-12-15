import {TOKENS} from "../../../common/lib/di/tokens";
import {inject, injectable} from "tsyringe";
import type {CommentRepository} from "../repository/comment.repository";
import type {CreateCommentDTO, UpdateCommentDTO} from "../dto";
import {commentNotFound, commentsNotFound, notCommentOwner} from "../error";
import {postNotFound} from "../../post/error";
import type {PostRepository} from "../../post/repository/post.repository";
import {NotificationService} from "../../notification/service/notification.service";
import {AppError} from "../../../common/pkg/error/error";

@injectable()
export class CommentService {
    constructor(@inject(TOKENS.CommentRepository) private readonly commentRepository: CommentRepository,
                @inject(TOKENS.PostRepository) private readonly postRepository: PostRepository,
                @inject(TOKENS.NotificationService) private readonly notificationService: NotificationService) {
    }


    async createComment(createCommentDto: CreateCommentDTO, userId: string) {
        const post = await this.postRepository.findPostById(createCommentDto.postId);
        if (!post) throw postNotFound;

        let parentComment = null;
        if (createCommentDto.parentId) {
            parentComment = await this.commentRepository.findCommentById(createCommentDto.parentId);
            if (!parentComment) throw commentNotFound;
            if (parentComment.postId.toString() !== createCommentDto.postId) {
                throw new AppError("Reply parent must belong to the same post", 400);
            }
            if (parentComment.parentId) {
                throw new AppError("Replies can only be added to a main comment", 400);
            }
        }

        const comment = await this.commentRepository.create({
            content: createCommentDto.content,
            userId,
            postId: createCommentDto.postId,
            parentId: createCommentDto.parentId ?? null,
        });

        const recipientId = parentComment?.userId.toString() ?? post.userId.toString();
        await this.notificationService.createForComment({
            recipientId,
            senderId: userId,
            commentId: comment._id.toString(),
            postId: createCommentDto.postId,
            type: parentComment ? "reply" : "comment",
            content: createCommentDto.content,
        });
        return comment;
    }

    async getCommentsByPost(postId: string) {
        const comments = await this.commentRepository.getMainCommentsByPost(postId);
        const replies = await this.commentRepository.getRepliesByParentIds(comments.map(comment => comment._id.toString()));
        const repliesByParent = new Map<string, typeof replies>();
        for (const reply of replies) {
            const parentId = reply.parentId!.toString();
            const parentReplies = repliesByParent.get(parentId) ?? [];
            parentReplies.push(reply);
            repliesByParent.set(parentId, parentReplies);
        }
        return comments.map(comment => ({
            ...comment.toObject(),
            replies: repliesByParent.get(comment._id.toString()) ?? [],
        }));
    }

    async getMyComments(userId: string) {
        const comments = await this.commentRepository.getCommentsByUser(userId);
        if (!comments) throw commentsNotFound
        return comments
    }

    async updateComment(id: string, dto: UpdateCommentDTO, userId: string) {
        const comment = await this.commentRepository.findCommentById(id);
        if (!comment) throw commentNotFound;
        if (comment.userId.toString() !== userId.toString()) throw notCommentOwner;
        return await this.commentRepository.updateComment({_id: id, userId, isDeleted: false}, dto);
    }

    async deleteComment(id: string, userId: string) {
        const comment = await this.commentRepository.findCommentById(id);
        if (!comment) throw commentNotFound;
        const post = await this.postRepository.findPostById(comment.postId.toString());
        if (!post) throw postNotFound;
        const isCommentOwner = comment.userId.toString() === userId;
        const isPostOwner = post.userId.toString() === userId;
        if (!isCommentOwner && !isPostOwner) throw notCommentOwner;

        const replies = await this.commentRepository.getRepliesByParentIds([id]);
        const commentIds = [id, ...replies.map(reply => reply._id.toString())];
        await this.commentRepository.deleteThread(commentIds);
        await this.notificationService.deleteForComments(commentIds);
        return {deletedCount: commentIds.length};
    }

}

