import {TOKENS} from "../../../common/lib/di/tokens";
import {inject, injectable} from "tsyringe";
import type {PostRepository} from "../repository/post.repository";
import type {CreatePostDTO, UpdatePostDTO} from "../dto";
import {notPostOwner, postNotFound, postsNotFound} from "../error";

@injectable()
export class PostService {
    constructor(@inject(TOKENS.PostRepository) private readonly postRepository: PostRepository) {}

    async createPost(dto: CreatePostDTO, userId: string) {
        return await this.postRepository.create({...dto, userId});
    }

    async getAllPosts() {
        const posts =  await this.postRepository.getAllPosts();
        if(!posts) throw postsNotFound;
        return posts ;
    }

    async getMyPosts(userId: string) {
        const posts = await this.postRepository.getPostsByUser(userId);
        if(!posts) throw postsNotFound;
        return posts ;
    }

    async getPostById(id: string) {
        const post = await this.postRepository.findPostById(id);
        if (!post) throw postNotFound;
        return post;
    }

    async updatePost(id: string, dto: UpdatePostDTO, userId: string) {
        const post = await this.postRepository.findPostById(id);
        if (!post) throw postNotFound;
        if (post.userId.toString() !== userId.toString()) throw notPostOwner;
        return await this.postRepository.updatePost({_id: id}, dto);
    }

    async deletePost(id: string, userId: string) {
        const deleted = await this.postRepository.softDelete(id, userId);
        if (!deleted) throw postNotFound;
        return deleted;
    }

}

