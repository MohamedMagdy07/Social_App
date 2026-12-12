import {z} from "zod";
import {COMMENT_CONTENT_MAX_LENGTH, COMMENT_MAX_MENTIONS} from "../enum/comment.maxcount";
import {isValidObjectId} from "mongoose";
const objectId = z.string().refine(isValidObjectId, {message: 'invalid id'});

const toArray = (value: unknown) => {
    if (!value) return undefined;
    return Array.isArray(value) ? value : [value];
};

export const mentionsFieldSchema = z.preprocess(
    toArray,
    z.array(objectId).max(COMMENT_MAX_MENTIONS).optional()
);

export const CreateCommentSchema = z.object({
    content: z.string().trim().max(COMMENT_CONTENT_MAX_LENGTH).optional(),
    parentCommentId: objectId.optional(),
    mentions: mentionsFieldSchema,
}).strict();
export type CreateCommentDTO = z.infer<typeof CreateCommentSchema>;

export const UpdateCommentSchema = z.object({
    content: z.string().trim().min(5).max(500),
}).strict();
export type UpdateCommentDTO = z.infer<typeof UpdateCommentSchema>;

