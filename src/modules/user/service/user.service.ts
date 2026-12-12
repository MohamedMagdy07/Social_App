import {TOKENS} from "../../../common/lib/di/tokens";
import {inject, injectable} from "tsyringe";
import { IUser } from "../interfaces/user.interface";
import type {ICloudProvider} from "../../../common/pkg/cloud/cloud.interface";
import type {UserRepository} from "../repository/user.repository";
import {AppError} from "../../../common/pkg/error/error";
import {ICacheProvider} from "../../../common/pkg/cache/cache.interfaces";
import {BlockedRepository} from "../repository/blocked.repository";
import {FriendsRequestRepository} from "../repository/friendsRequest.repository";
import {FriendsRepository} from "../repository/friends.repository";
import {Types} from "mongoose";

@injectable()
export class UserService {
    constructor(
        @inject(TOKENS.CloudProvider) private readonly cloudProvider: ICloudProvider,
        @inject(TOKENS.UserRepository) private readonly userRepository: UserRepository,
        @inject(TOKENS.BlockListRepository) private readonly blockListRepository: BlockedRepository,
        @inject(TOKENS.FriendRequestRepository) private readonly friendRequestRepository: FriendsRequestRepository,
        @inject(TOKENS.FriendListRepository) private readonly friendListRepository: FriendsRepository,
        @inject(TOKENS.CacheProvider) private readonly cacheProvider: ICacheProvider
    ) {}


    async getAllUsers(): Promise<Array<Omit<IUser, "password">>> {
        return await this.userRepository.getAllUsers();
    }

    async getUser(userId: string) {
        if (!Types.ObjectId.isValid(userId)) throw new AppError("User not found", 404);
        const user = await this.userRepository.findUserById(new Types.ObjectId(userId));
        if (!user) throw new AppError("User not found", 404);
        return user;
    }

    async getFriends(userId: string) {
        const relations = await this.friendListRepository.getForUser(userId);
        const friendIds = [...new Set(relations.map(relation =>
            relation.userId.toString() === userId ? relation.friendId.toString() : relation.userId.toString()
        ))];
        const friends = await Promise.all(friendIds.map(async friendId => {
            if (!Types.ObjectId.isValid(friendId)) return null;
            const friend = await this.userRepository.findUserById(new Types.ObjectId(friendId));
            if (!friend) return null;
            return {
                _id: friend._id.toString(),
                userName: friend.userName,
                profilePicPath: friend.profilePicPath,
                online: false,
            };
        }));
        return friends.filter((friend): friend is NonNullable<typeof friend> => friend !== null)
            .map(friend => ({_id: friend._id, friend}));
    }

    async canSendDirectMessage(userId: string, recipientId: string) {
        if (!Types.ObjectId.isValid(recipientId)) return false;
        const [recipient, blocked, relations] = await Promise.all([
            this.userRepository.findUserById(new Types.ObjectId(recipientId)),
            this.blockListRepository.getOne({$or: [
                {userId, blockedUserId: recipientId},
                {userId: recipientId, blockedUserId: userId},
            ]}),
            this.friendListRepository.getForUser(userId),
        ]);
        if (!recipient || blocked) return false;
        return relations.some(relation =>
            (relation.userId.toString() === userId && relation.friendId.toString() === recipientId) ||
            (relation.friendId.toString() === userId && relation.userId.toString() === recipientId)
        );
    }

     uploadProfilePic = async (file:Express.Multer.File,userId:string)=>{
       const path =  await this.cloudProvider.uploadFile(file,`users/${userId}`);
         await this.userRepository.update({_id: userId}, {profilePicPath: path});
    }

    async createFriendRequest(userId: string, receiverId: string) {
        if (userId === receiverId) throw new AppError('Cannot send friend request to yourself', 400);
        const key = `friends:${userId}`;
        const isFriend = await this.cacheProvider.setIsMember(key, receiverId);
        if (isFriend) throw new AppError('Already friends', 400);
        const isBlocked = await this.blockListRepository.getOne({
            $or: [
                {userId: userId, blockedUserId: receiverId},
                {userId: receiverId, blockedUserId: userId}
            ]
        });
        if (isBlocked) throw new AppError('User is blocked', 403);
        const requestExist = await this.friendRequestRepository.getOne({
            $or: [
                {senderId: userId, receiverId: receiverId},
                {senderId: receiverId, receiverId: userId}
            ]
        });
        if (requestExist) throw new AppError('Friend request already sent', 400);

        await this.friendRequestRepository.create({
            senderId: userId,
            receiverId: receiverId
        })
    }

    async acceptRequest(userId: string, requestId: string) {
        const friendRequest = await this.friendRequestRepository.getOne({_id: requestId});
        if (!friendRequest) throw new AppError('Friend request not found', 404);
        if (friendRequest.receiverId.toString() !== userId) throw new AppError('not allowed to accept this request', 403);
        await this.friendRequestRepository.delete({_id: requestId});
        await this.friendListRepository.create({userId: userId, friendId: friendRequest.senderId});
        const key1 = `friends:${userId}`;
        const key2 = `friends:${friendRequest.senderId.toString()}`;
        await this.cacheProvider.setAdd(key1, friendRequest.senderId.toString());
        await this.cacheProvider.setAdd(key2, userId);
    }

    async declineRequest(userId: string, requestId: string) {
        const friendRequest = await this.friendRequestRepository.getOne({_id: requestId});
        if (!friendRequest) throw new AppError('Friend request not found', 404);
        if (friendRequest.receiverId.toString() !== userId) throw new AppError('not allowed to decline this request', 403);
        await this.friendRequestRepository.delete({_id: requestId});
    }

    async blockUser(userId: string, blockedUserId: string) {
        await this.blockListRepository.create({userId: userId, blockedUserId: blockedUserId});
        await this.friendListRepository.delete({
            $or: [
                {userId: userId, friendId: blockedUserId},
                {userId: blockedUserId, friendId: blockedUserId}
            ]
        })
        const key1 = `friends:${userId}`;
        const key2 = `friends:${blockedUserId}`;
        await this.cacheProvider.setRem(key1, blockedUserId);
        await this.cacheProvider.setRem(key2, userId);
    }
}

