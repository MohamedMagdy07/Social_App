import type {LoginDTO, RegisterDTO, ResetPasswordDTO, SendOTPDTO, VerifyAccountDTO} from "../dto";
import {TOKENS} from "../../../common/lib/di/tokens";
import {inject, injectable} from "tsyringe";
import type {UserRepository} from "../../user/repository/user.repository";
import bcrypt from "bcrypt";
import {userExists, userNotExists, userNotVerified, userVerified} from "../../user/error";
import {invalidOtp, noOtp, wrongPassword} from "../error";
import type {AuthRepository} from "../repository/auth.repository";
import {comparePassword, hashPassword} from "../utils/password.hashing";
import {generateToken, verifyToken} from "../utils/token";
import {generateOTP} from "../../../common/pkg/utils/OtpGenerator";
import type {INotificationProvider} from "../../../common/pkg/notification/interface";
import crypto from "crypto";
import {IUserPayload} from "../../../common/lib/interfaces/userPayload.interface";
import type {ICacheProvider} from "../../../common/pkg/cache/cache.interfaces";
import {AppError} from "../../../common/pkg/error/error";
import {convertToSeconds, Time} from "../../../common/pkg/utils/TimeConversion";


@injectable()
export class AuthService {

    constructor(
        @inject(TOKENS.UserRepository) private readonly userRepository: UserRepository,
        @inject(TOKENS.AuthRepository) private readonly authRepository: AuthRepository,
        @inject(TOKENS.CacheProvider) private readonly cacheProvider: ICacheProvider,
        @inject(TOKENS.MailjetProvider) private readonly mailProvider: INotificationProvider,
    ) {}

    async login(loginDto: LoginDTO) {
        const loginTriesKey = `login-tries:${loginDto.email}`;
        let cachedTries = await this.cacheProvider.get(loginTriesKey);
        if (cachedTries === '0') throw new AppError('Too Many Requests To Login', 429);
        const user = await this.authRepository.findUserByEmail(loginDto.email);
        if (!user) throw userNotExists;
        if (!user.isVerified) throw userNotVerified;
        if (!user.password) throw wrongPassword;

        const isPasswordMatch = await comparePassword(loginDto.password, user.password);
        if (!isPasswordMatch) {
            const cachedTTL = await this.cacheProvider.getTtl(loginTriesKey);
            cachedTries = cachedTries ?? '4';
            const ttl = cachedTTL > 0 ? cachedTTL : 180;
            await this.cacheProvider.set(loginTriesKey, String(Number(cachedTries) - 1), ttl);
            throw wrongPassword;
        }
        await this.cacheProvider.delete(loginTriesKey);
        const jti = crypto.randomUUID()

        await this.cacheProvider.set(`refreshToken:${jti}`, jti, convertToSeconds(7, Time.DAYS));


        const accessToken = await generateToken(
            {
                id: user._id,
                email: user.email,
                userName: user.userName,
            },
            "12h"
        );
        const refreshToken = await generateToken(
            {
                jti:jti,
                id: user._id,
                email: user.email,
                userName: user.userName,
            },
            "7d"
        );
        return {
            accessToken,
            refreshToken,
            user: {
                _id: user._id.toString(),
                id: user._id.toString(),
                userName: user.userName,
                email: user.email,
                profilePicPath: user.profilePicPath,
            },
        };
    }

    async register(registerDto: RegisterDTO) {
        const user = await this.userRepository.findUserWithoutPassword({email: registerDto.email, isDeleted: false});
        if (user) throw userExists;
        registerDto.password = await bcrypt.hash(registerDto.password, 10);
        const createdUser = await this.userRepository.create(registerDto);
        createdUser.password = "";
        return createdUser;
    }

    async sendOtp(sendOtpDto: SendOTPDTO) {
        const user = await this.userRepository.findUserWithoutPassword({email:sendOtpDto.email,isDeleted:false});
        if (!user) throw userNotExists;
        const code = generateOTP();
        await this.cacheProvider.set(`otp:${user.email}`, code, convertToSeconds(5, Time.MINUTES));
        await this.mailProvider.send(user.email, 'new OTP', `<h1>Your new OTP is ${code}</h1>`);
    }

    async resetPassword(resetPasswordDto: ResetPasswordDTO) {
        const user = await this.authRepository.findUserByEmail(resetPasswordDto.email);
        if (!user) throw userNotExists;
        const otp = await this.cacheProvider.get(`otp:${resetPasswordDto.email}`);
        if (!otp) throw noOtp;
        if (otp !== resetPasswordDto.code) throw invalidOtp;
        const hashedPassword = await hashPassword(resetPasswordDto.newPassword);
        await this.userRepository.updateUser({email:resetPasswordDto.email}, { password: hashedPassword });

        await this.cacheProvider.delete(`otp:${resetPasswordDto.email}`);
    }

    async verifyAccount(verifyAccountDto: VerifyAccountDTO) {
        const userExist = await this.userRepository.findUserWithoutPassword({email: verifyAccountDto.email, isDeleted: false});
        if (!userExist) throw userNotExists;
        if (userExist.isVerified) throw userVerified;

        const otp = await this.cacheProvider.get(`otp:${verifyAccountDto.email}`);
        if (!otp) throw noOtp;
        if (otp !== verifyAccountDto.code) throw invalidOtp;

        await this.cacheProvider.delete(`otp:${verifyAccountDto.email}`);
        const verifiedUser = await this.authRepository.verifyUser(verifyAccountDto.email);
        return verifiedUser;
    }


    async refreshToken(token:string) {
        let payload: IUserPayload;
        try {
            payload = verifyToken(token) as IUserPayload;
        } catch {
            throw new AppError("Invalid or expired refresh token", 401);
        }
        const tokenId = await this.cacheProvider.get(`refreshToken:${payload.jti}`);
        if (!tokenId) throw new AppError('Invalid or expired refresh token', 401);

        const jti = crypto.randomUUID();

        await this.cacheProvider.delete(`refreshToken:${tokenId}`);
        await this.cacheProvider.set(`refreshToken:${jti}`, jti, convertToSeconds(7, Time.DAYS));

        const accessToken = await generateToken(
            {
                sub: payload.sub,
                user:payload.userName,
                id: payload.id,
                email: payload.email,
            },
            "12h"
        );
        const refreshToken = await generateToken(
            {
                jti:jti,
                user:payload.userName,
                sub: payload.sub,
                id: payload.id,
                email: payload.email,
            },
            "7d"
        );


        return {accessToken,refreshToken};
    }

    async revokeRefreshToken(token: string) {
        try {
            const payload = verifyToken(token) as IUserPayload;
            if (payload.jti) await this.cacheProvider.delete(`refreshToken:${payload.jti}`);
        } catch {}
    }

    async forgetPassword() {
    }

    async updateProfile() {

    }
}

