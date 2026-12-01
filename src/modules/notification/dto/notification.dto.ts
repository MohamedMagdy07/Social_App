import {z} from "zod";

export const createNotificationDTO = z.object({
    recipient_id: z.string(),
    sender_id: z.string(),
    type: z.string().trim().min(1),
    target_id: z.string(),
}).strict();
