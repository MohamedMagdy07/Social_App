import {z} from "zod";

export const CreateGroupSchema = z.object({
    name: z.string().trim().min(1).max(100),
    users: z.array(z.string().min(1)).min(1),
}).strict();
export type CreateGroupDTO = z.infer<typeof CreateGroupSchema>;

export const SendMessageSchema = z.object({
    content: z.string().trim().min(1).max(5000),
}).strict();
export type SendMessageDTO = z.infer<typeof SendMessageSchema>;

export const MessagePageSchema = z.object({
    limit: z.coerce.number().int().min(1).max(100).default(50),
    skip: z.coerce.number().int().min(0).default(0),
}).strict();
