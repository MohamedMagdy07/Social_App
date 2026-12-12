import { z } from "zod";
import {Gender} from "../../../common/lib/enum";

export const RegisterSchema = z.object({
    email: z.string().email().toLowerCase().trim(),
    userName: z.string().trim().min(3).max(25),
    password: z.string().trim().min(6).max(16),
    dateOfBirth: z.coerce.date().optional(),
    gender: z.enum(["male", "female"]).default("male")
        .transform((gender) => gender === "male" ? Gender.MALE : Gender.FEMALE),
}).strict();

export type RegisterDTO = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
    email: z.string().email().toLowerCase().trim(),
    password: z.string().trim().min(6).max(16),
}).strict();

export type LoginDTO = z.infer<typeof LoginSchema>;

export const VerifyAccountSchema = z.object({
    email: z.string().email().toLowerCase().trim(),
    code: z.string().trim().length(6),
}).strict();
export type VerifyAccountDTO = z.infer<typeof VerifyAccountSchema>;

export const ResetPasswordSchema = z.object({
    email: z.string().email().toLowerCase().trim(),
    code: z.string().trim().length(6),
    newPassword: z.string().trim().min(6).max(16),
}).strict();
export type ResetPasswordDTO = z.infer<typeof ResetPasswordSchema>;

export const SendOTPSchema = z.object({
    email: z.string().email().toLowerCase().trim(),
}).strict();
export type SendOTPDTO = z.infer<typeof SendOTPSchema>;

export const Enable2StepVerificationSchema = z.object({
    email: z.string().email().toLowerCase().trim(),
    code: z.string().trim().length(6),
}).strict();
export type Enable2StepVerificationDTO = z.infer<typeof Enable2StepVerificationSchema>;

