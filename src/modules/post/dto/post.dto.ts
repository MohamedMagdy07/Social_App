import {z} from "zod";

export const CreatePostSchema = z.object({
    content: z.string().trim().min(5).max(500),
}).strict();
export type CreatePostDTO = z.infer<typeof CreatePostSchema>;

export const UpdatePostSchema = z.object({
    content: z.string().trim().min(5).max(500),
}).strict();
export type UpdatePostDTO = z.infer<typeof UpdatePostSchema>;

