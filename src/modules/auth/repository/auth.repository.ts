import { User } from "../../user/model/user.model";
import {injectable} from "tsyringe";

@injectable()
export class AuthRepository {
    constructor() {}

    async findUserByEmail(email: string) {
        return User.findOne({ email, isDeleted: false });
    }

    async checkEmailExists(email: string): Promise<boolean> {
        const user = await User.exists({ email });
        return Boolean(user);
    }

    async verifyUser(email: string) {
        return User.updateOne({ email }, { isVerified: true });
    }

    async enable2StepVerification(email: string) {
        return User.updateOne({ email }, { twoStepVerification: true });
    }
}

