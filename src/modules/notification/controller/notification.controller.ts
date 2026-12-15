import {NextFunction, Request, Response} from "express";
import {inject, injectable} from "tsyringe";
import {TOKENS} from "../../../common/lib/di/tokens";
import {NotificationService} from "../service/notification.service";

@injectable()
export class NotificationController {
    constructor(@inject(TOKENS.NotificationService) private readonly notificationService: NotificationService) {}

    getMine = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await this.notificationService.getForUser(req.user!.id!);
            res.status(200).json({success: true, data: result});
        } catch (error) { next(error); }
    };

    markSeen = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const notification = await this.notificationService.markSeen(req.params.id as string, req.user!.id!);
            res.status(200).json({success: true, data: notification});
        } catch (error) { next(error); }
    };

    markAllSeen = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = await this.notificationService.markAllSeen(req.user!.id!);
            res.status(200).json({success: true, data: result});
        } catch (error) { next(error); }
    };

    deleteMine = async (req: Request, res: Response, next: NextFunction) => {
        try {
            await this.notificationService.delete(req.params.id as string, req.user!.id!);
            res.status(200).json({success: true, message: "Notification deleted"});
        } catch (error) { next(error); }
    };
}
