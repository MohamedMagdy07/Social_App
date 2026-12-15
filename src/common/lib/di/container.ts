import {container as diContainer} from "tsyringe";
import {TOKENS} from "./tokens";

import {UserService} from "../../../modules/user/service/user.service";
import {AuthService} from "../../../modules/auth/service/auth.service";
import {PostService} from "../../../modules/post/service/post.service";
import {CommentService} from "../../../modules/comment/service/comment.service";
import {ChatService} from "../../../modules/chat/service/chat.service";
import {NotificationService} from "../../../modules/notification/service/notification.service";

import {UserController} from "../../../modules/user/controller/user.controller";
import {AuthController} from "../../../modules/auth/controller/auth.controller";
import {PostController} from "../../../modules/post/controller/post.controller";
import {CommentController} from "../../../modules/comment/controller/comment.controller";
import {ChatController} from "../../../modules/chat/controller/chat.controller";
import {NotificationController} from "../../../modules/notification/controller/notification.controller";

import {UserRepository} from "../../../modules/user/repository/user.repository";
import {FriendsRepository} from "../../../modules/user/repository/friends.repository";
import {FriendsRequestRepository} from "../../../modules/user/repository/friendsRequest.repository";
import {BlockedRepository} from "../../../modules/user/repository/blocked.repository";
import {AuthRepository} from "../../../modules/auth/repository/auth.repository";
import {PostRepository} from "../../../modules/post/repository/post.repository";
import {CommentRepository} from "../../../modules/comment/repository/comment.repository";
import {GroupRepository} from "../../../modules/chat/repository/group.repository";
import {MessageRepository} from "../../../modules/chat/repository/message.repository";
import {NotificationRepository} from "../../../modules/notification/repository/notification.repository";

import {s3CloudProvider} from "../cloud/init";
import {firebaseProvider, mailjetProvider, nodemailerProvider} from "../notification/init";
import {cacheProvider} from "../cache/init";

diContainer.registerSingleton(TOKENS.UserService, UserService);
diContainer.registerSingleton(TOKENS.AuthService, AuthService);
diContainer.registerSingleton(TOKENS.PostService, PostService);
diContainer.registerSingleton(TOKENS.CommentService, CommentService);
diContainer.registerSingleton(TOKENS.ChatService, ChatService);
diContainer.registerSingleton(TOKENS.NotificationService, NotificationService);
diContainer.registerSingleton(TOKENS.UserController, UserController);
diContainer.registerSingleton(TOKENS.AuthController, AuthController);
diContainer.registerSingleton(TOKENS.PostController, PostController);
diContainer.registerSingleton(TOKENS.CommentController, CommentController);
diContainer.registerSingleton(TOKENS.ChatController, ChatController);
diContainer.registerSingleton(TOKENS.NotificationController, NotificationController);
diContainer.registerSingleton(TOKENS.UserRepository, UserRepository);
diContainer.registerSingleton(TOKENS.FriendListRepository, FriendsRepository);
diContainer.registerSingleton(TOKENS.FriendRequestRepository, FriendsRequestRepository);
diContainer.registerSingleton(TOKENS.BlockListRepository, BlockedRepository);
diContainer.registerSingleton(TOKENS.AuthRepository, AuthRepository);
diContainer.registerSingleton(TOKENS.PostRepository, PostRepository);
diContainer.registerSingleton(TOKENS.CommentRepository, CommentRepository);
diContainer.registerSingleton(TOKENS.GroupRepository, GroupRepository);
diContainer.registerSingleton(TOKENS.MessageRepository, MessageRepository);
diContainer.registerSingleton(TOKENS.NotificationRepository, NotificationRepository);
diContainer.registerInstance(TOKENS.CloudProvider, s3CloudProvider);
diContainer.registerInstance(TOKENS.MailjetProvider, mailjetProvider);
diContainer.registerInstance(TOKENS.NodemailerProvider, nodemailerProvider);
diContainer.registerInstance(TOKENS.CacheProvider, cacheProvider);
diContainer.registerInstance(TOKENS.FirebaseProvider, firebaseProvider);

export {diContainer as container};
