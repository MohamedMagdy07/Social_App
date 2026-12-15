import {Server} from "socket.io";
import {Server as HttpServer} from "node:http";
import {socketAuth} from "./socket.auth";
import {container} from "../di/container";
import {TOKENS} from "../di/tokens";
import type {ChatService} from "../../../modules/chat/service/chat.service";
import type {UserService} from "../../../modules/user/service/user.service";

type Acknowledge = (result: {ok: boolean; error?: string; message?: unknown}) => void;

let io: Server | undefined;
const onlineUsers = new Set<string>();

export function initSocket(httpServer: HttpServer): void {
    const chatService = container.resolve<ChatService>(TOKENS.ChatService);
    const userService = container.resolve<UserService>(TOKENS.UserService);
    io = new Server(httpServer);
    io.use(socketAuth);

    io.on("connection", socket => {
        const userId = socket.data.user.id as string;
        socket.join(`user:${userId}`);

        void chatService.joinableGroups(userId).then(groups => {
            groups.forEach(group => socket.join(`group:${group._id.toString()}`));
        });

        if (!onlineUsers.has(userId)) {
            onlineUsers.add(userId);
            void userService.getFriends(userId).then(friends => {
                friends.forEach(({friend}) => io!.to(`user:${friend._id}`).emit("presence:online", {userId}));
            });
        }

        void userService.getFriends(userId).then(friends => {
            friends.forEach(({friend}) => {
                if (onlineUsers.has(friend._id)) socket.emit("presence:online", {userId: friend._id});
            });
        });

        socket.on("disconnect", () => {
            const socketsForUser = io!.sockets.adapter.rooms.get(`user:${userId}`);
            if (!socketsForUser || socketsForUser.size === 0) {
                onlineUsers.delete(userId);
                void userService.getFriends(userId).then(friends => {
                    friends.forEach(({friend}) => io!.to(`user:${friend._id}`).emit("presence:offline", {userId}));
                });
            }
        });

        socket.on("group:join", async (data: {groupId?: string} = {}, acknowledge: Acknowledge = () => {}) => {
            const groupId = data.groupId;
            if (!groupId || !await chatService.canJoinGroup(userId, groupId)) {
                acknowledge({ok: false, error: "Not a member"});
                return;
            }
            await socket.join(`group:${groupId}`);
            acknowledge({ok: true});
        });

        socket.on("private:send", async (data: {to?: string; text?: string} = {}, acknowledge: Acknowledge = () => {}) => {
            const text = data.text?.trim();
            if (!data.to || !text || text.length > 5000) {
                acknowledge({ok: false, error: "Recipient and a message of up to 5000 characters are required"});
                return;
            }
            try {
                const message = await chatService.sendMessageFromSocket(userId, data.to, text);
                io!.to(`user:${data.to}`).to(`user:${userId}`).emit("private:message", message);
                acknowledge({ok: true, message});
            } catch (error) {
                acknowledge({ok: false, error: error instanceof Error ? error.message : "Unable to send message"});
            }
        });

        socket.on("group:send", async (data: {groupId?: string; text?: string} = {}, acknowledge: Acknowledge = () => {}) => {
            const text = data.text?.trim();
            if (!data.groupId || !text || text.length > 5000) {
                acknowledge({ok: false, error: "Group and a message of up to 5000 characters are required"});
                return;
            }
            try {
                const message = await chatService.sendGroupMessageFromSocket(userId, data.groupId, text);
                io!.to(`group:${data.groupId}`).emit("group:message", message);
                acknowledge({ok: true, message});
            } catch (error) {
                acknowledge({ok: false, error: error instanceof Error ? error.message : "Unable to send message"});
            }
        });

        socket.on("typing", (data: {to?: string; groupId?: string} = {}) => {
            if (data.groupId) {
                void chatService.canJoinGroup(userId, data.groupId).then(isMember => {
                    if (isMember) socket.to(`group:${data.groupId}`).emit("typing", {
                        from: {_id: userId, userName: socket.data.user.userName},
                        groupId: data.groupId,
                    });
                });
                return;
            }
            if (data.to) {
                void userService.canSendDirectMessage(userId, data.to).then(canSend => {
                    if (canSend) socket.to(`user:${data.to}`).emit("typing", {
                        from: {_id: userId, userName: socket.data.user.userName},
                    });
                });
            }
        });
    });
}

export function getIO(): Server {
    if (!io) throw new Error("Socket.IO has not been initialized");
    return io;
}

export function emitToUser(userId: string, event: string, data: unknown): void {
    io?.to(`user:${userId}`).emit(event, data);
}
