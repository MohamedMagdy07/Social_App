import {NextFunction, Request, Response} from "express";
import {ZodType} from "zod";
import {AppError} from "../../pkg/error/error";


export function validate(schema: ZodType) {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = schema.safeParse(req.body);
            if (!result.success) {
                const message = result.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join(', ');
                throw new AppError(message, 400);
            }

            req.body = result.data;
            next();
        } catch (error) {
            next(error);
        }
    }
}
