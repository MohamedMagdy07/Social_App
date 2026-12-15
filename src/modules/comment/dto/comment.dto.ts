import {z} from "zod";
import {COMMENT_CONTENT_MAX_LENGTH} from "../enum/comment.maxcount";
import {isValidObjectId} from "mongoose";
const objectId = z.string().refine(isValidObjectId, {message: 'invalid id'});

export const CreateCommentSchema = z.object({
    content: z.string().trim().min(5).max(COMMENT_CONTENT_MAX_LENGTH),
    postId: objectId,
    parentId: objectId.optional(),
}).strict();
export type CreateCommentDTO = z.infer<typeof CreateCommentSchema>;

export const UpdateCommentSchema = z.object({
    content: z.string().trim().min(5).max(COMMENT_CONTENT_MAX_LENGTH),
}).strict();
export type UpdateCommentDTO = z.infer<typeof UpdateCommentSchema>;

