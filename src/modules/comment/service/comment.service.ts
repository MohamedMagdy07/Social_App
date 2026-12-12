import {TOKENS} from "../../../common/lib/di/tokens";
import {inject, injectable} from "tsyringe";
import type {CommentRepository} from "../repository/comment.repository";
import type {CreateCommentDTO, UpdateCommentDTO} from "../dto";
import {commentNotFound, commentsNotFound, notCommentOwner} from "../error";
import {postNotFound} from "../../post/error";
import type {PostRepository} from "../../post/repository/post.repository";

@injectable()
export class CommentService {
    constructor(@inject(TOKENS.CommentRepository) private readonly commentRepository: CommentRepository,
                @inject(TOKENS.PostRepository) private readonly postRepository: PostRepository) {
    }


    async createComment(createCommentDto: CreateCommentDTO, userId: string) {
        const post = await this.postRepository.findPostById(createCommentDto.parentCommentId);
        if (!post) throw postNotFound;
        return await this.commentRepository.create({
            content: createCommentDto.content,
            userId,
            parentCommentId: createCommentDto.parentCommentId,
        });
    }

    async getCommentsByPost(postId: string) {
        const comments = await this.commentRepository.getCommentsByPost(postId);
        if (!comments) throw commentsNotFound
        return comments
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
        return await this.commentRepository.updateComment({_id: id}, dto);
    }

    async deleteComment(id: string, userId: string) {
        const deleted = await this.commentRepository.softDelete(id, userId);
        if (!deleted) throw commentNotFound;
        return deleted;
    }

}

