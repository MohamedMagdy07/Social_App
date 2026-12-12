import jwt from "jsonwebtoken";
import {env} from "../config/env";
import {IUserPayload} from "../interfaces/userPayload.interface";
import {Socket} from "socket.io";

declare module "socket.io" {
    interface SocketData {
        user: IUserPayload;
    }
}

export function socketAuth(socket: Socket, next: (error?: Error) => void) {
    const token = socket.handshake.auth?.token;
    if (typeof token !== "string" || !token) return next(new Error("UNAUTHORIZED"));
    try {
        const user = jwt.verify(token, env.jwt.secret) as IUserPayload;
        if (!user.id) return next(new Error("UNAUTHORIZED"));
        socket.data.user = user;
        next();
    } catch {
        next(new Error("UNAUTHORIZED"));
    }
}
