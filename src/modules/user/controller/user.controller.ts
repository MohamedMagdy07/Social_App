import {NextFunction, Request, Response} from "express";
import userService, {UserService} from "../service/user.service";

export class UserController {
    private userService: UserService = userService;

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

    uploadProfilePic = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try{
            await this.userService.uploadProfilePic(req.file as Express.Multer.File,req.user!.id!);
            res.json({message:"Profile picture uploaded successfully",success:true})
        }catch (error){
            next(error);
        }
    }
}

export default new UserController();
