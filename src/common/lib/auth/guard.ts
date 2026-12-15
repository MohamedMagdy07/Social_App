import jwt, {JwtPayload} from "jsonwebtoken";
import {env} from "../config/env";
import {AppError} from "../../pkg/error/error";
import {NextFunction, Request, Response} from "express";
import {IUserPayload} from "../interfaces/userPayload.interface";

export function authGuard(req: Request, _res: Response, next: NextFunction) {
    const authorization = req.get("authorization");
    const bearerToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    const token = req.cookies?.access_token ?? bearerToken;
    if (!token) return next(new AppError('no token provided', 401));
    try {
        req.user = jwt.verify(token, env.jwt.secret) as IUserPayload;
        next();
    } catch {
        next(new AppError("Invalid or expired token", 401));
    }
}

export const graphQlAuthGuard = (context: any) => {
    const authorization = context.headers.authorization;
    if (!authorization) throw new AppError("Authorization required", 403);
    const token = authorization.split(' ')[1];
    if (!token) throw new AppError('Token required', 403);

    const payload = jwt.verify(token, env.jwt.secret) as JwtPayload;
    return payload;
}
