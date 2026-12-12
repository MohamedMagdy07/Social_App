import {NextFunction, Request, Response} from "express";
import {TOKENS} from "../../../common/lib/di/tokens";
import {inject, injectable} from "tsyringe";
import type {UserService} from "../service/user.service";

@injectable()
export class UserController {
    constructor(@inject(TOKENS.UserService) private readonly userService: UserService) {}

    getAllUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const users = await this.userService.getAllUsers();
            res.status(200).json({
                message: "Users fetched successfully",
                success: true,
                data: users
            });
        } catch (err) {
            next(err);
        }
    };

    getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const user = await this.userService.getUser(req.user!.id!);
            res.status(200).json({success: true, data: user});
        } catch (err) { next(err); }
    };

    getFriends = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const friends = await this.userService.getFriends(req.user!.id!);
            res.status(200).json({success: true, data: friends});
        } catch (err) { next(err); }
    };

    uploadProfilePic = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try{
            await this.userService.uploadProfilePic(req.file as Express.Multer.File,req.user!.id!);
            res.json({message:"Profile picture uploaded successfully",success:true})
        }catch (error){
            next(error);
        }
    }
}

