import {NextFunction, Request, Response} from "express";
import {inject, injectable} from "tsyringe";
import {TOKENS} from "../../../common/lib/di/tokens";
import {ChatService} from "../service/chat.service";
import {MessagePageSchema} from "../dto/chat.dto";
import {getIO} from "../../../common/lib/socket-io/socket.io";

@injectable()
export class ChatController {
    constructor(@inject(TOKENS.ChatService) private readonly chatService: ChatService) {}

    createGroup = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const group = await this.chatService.createGroup(req.user!.id!, req.body);
            const io = getIO();
            for (const userId of group.users) io.to(`user:${userId.toString()}`).emit("group:added", group);
            res.status(201).json({success: true, message: "Group created successfully", data: group});
        } catch (err) { next(err); }
    };

    getConversations = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const conversations = await this.chatService.getConversations(req.user!.id!);
            res.status(200).json({success: true, message: "Conversations fetched successfully", data: conversations});
        } catch (err) { next(err); }
    };

    getGroups = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const groups = await this.chatService.getGroups(req.user!.id!);
            res.status(200).json({success: true, data: groups});
        } catch (err) { next(err); }
    };

    sendDirectMessage = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = req.user!.id!;
            const recipientId = req.params.userId as string;
            const message = await this.chatService.sendDM(userId, recipientId, req.body);
            getIO().to(`user:${recipientId}`).to(`user:${userId}`).emit("private:message", message);
            res.status(201).json({success: true, message: "Message sent successfully", data: message});
        } catch (err) { next(err); }
    };

    sendGroupMessage = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const groupId = req.params.groupId as string;
            const message = await this.chatService.sendGroupMessage(req.user!.id!, groupId, req.body);
            getIO().to(`group:${groupId}`).emit("group:message", message);
            res.status(201).json({success: true, message: "Message sent successfully", data: message});
        } catch (err) { next(err); }
    };

    getMessages = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const {skip, limit} = MessagePageSchema.parse(req.query);
            const messages = await this.chatService.getMessages(req.user!.id!, req.params.conversationId as string, skip, limit);
            res.status(200).json({success: true, message: "Messages fetched successfully", data: messages});
        } catch (err) { next(err); }
    };

    getDirectMessages = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const {skip, limit} = MessagePageSchema.parse(req.query);
            const messages = await this.chatService.getDM(req.user!.id!, req.params.userId as string, skip, limit);
            res.status(200).json({success: true, data: {messages}});
        } catch (err) { next(err); }
    };

    getGroupMessages = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const {skip, limit} = MessagePageSchema.parse(req.query);
            const messages = await this.chatService.getMessages(req.user!.id!, req.params.groupId as string, skip, limit);
            res.status(200).json({success: true, data: {messages}});
        } catch (err) { next(err); }
    };
}
