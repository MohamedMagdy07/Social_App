import userRepository from "../repository/user.repository";
import { IUser } from "../interfaces/user.interface";
import {ICloudProvider} from "../../../common/pkg/cloud/cloud.interface";
import {s3CloudProvider} from "../../../common/lib/cloud/init";
import {UserRepository} from "../repository/user.repository";

export class UserService {
    private readonly cloudProvider:ICloudProvider = s3CloudProvider
    private userRepository: UserRepository = userRepository;



    async getAllUsers(): Promise<IUser[]> {
        return await userRepository.getAllUsers();
    }

     uploadProfilePic = async (file:Express.Multer.File,userId:string)=>{
       const path =  await this.cloudProvider.uploadFile(file,`users/${userId}`);
         await userRepository.update({_id: userId}, {profilePicPath: path});
    }

}

export default new UserService();
