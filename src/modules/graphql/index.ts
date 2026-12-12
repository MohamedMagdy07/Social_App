import {createHandler} from "graphql-http/lib/use/express";
import {GraphQLError} from "graphql";
import {
    GraphQLID,
    GraphQLInt,
    GraphQLList,
    GraphQLNonNull,
    GraphQLObjectType,
    GraphQLSchema,
    GraphQLString,
} from "graphql/type";
import {container} from "../../common/lib/di/container";
import {TOKENS} from "../../common/lib/di/tokens";
import {verifyToken} from "../../modules/auth/utils/token";
import {RegisterSchema} from "../../modules/auth/dto";
import {CreatePostSchema} from "../../modules/post/dto";
import type {AuthService} from "../../modules/auth/service/auth.service";
import type {PostService} from "../../modules/post/service/post.service";
import type {UserService} from "../../modules/user/service/user.service";
import type {IUserPayload} from "../../common/lib/interfaces/userPayload.interface";
import {GQLUserType} from "../user/graphql/user.type";

interface GraphQLContext extends Record<PropertyKey, unknown> {
    user: IUserPayload | null;
}

const authService = container.resolve<AuthService>(TOKENS.AuthService);
const postService = container.resolve<PostService>(TOKENS.PostService);
const userService = container.resolve<UserService>(TOKENS.UserService);

const GQLPostType = new GraphQLObjectType({
    name: "Post",
    fields: {
        id: {type: GraphQLID, resolve: post => post._id.toString()},
        content: {type: GraphQLString},
        createdAt: {type: GraphQLString, resolve: post => post.createdAt?.toISOString()},
    },
});

function requireUser(context: GraphQLContext) {
    if (!context.user?.id) {
        throw new GraphQLError("Authentication required", {
            extensions: {code: "UNAUTHENTICATED"},
        });
    }
    return context.user;
}

const query = new GraphQLObjectType({
    name: "RootQuery",
    fields: {
        me: {
            type: GQLUserType,
            resolve: (_parent, _args, context: GraphQLContext) => userService.getUser(requireUser(context).id!),
        },
        posts: {
            type: new GraphQLList(GQLPostType),
            resolve: () => postService.getAllPosts(),
        },
    },
});

const mutation = new GraphQLObjectType({
    name: "RootMutation",
    fields: {
        createUser: {
            type: GQLUserType,
            args: {
                userName: {type: new GraphQLNonNull(GraphQLString)},
                email: {type: new GraphQLNonNull(GraphQLString)},
                password: {type: new GraphQLNonNull(GraphQLString)},
                gender: {type: GraphQLString, defaultValue: "male"},
            },
            resolve: (_parent, args: {userName: string; email: string; password: string; gender: string}) =>
                authService.register(RegisterSchema.parse(args)),
        },
        createPost: {
            type: GQLPostType,
            args: {content: {type: new GraphQLNonNull(GraphQLString)}},
            resolve: (_parent, args: {content: string}, context: GraphQLContext) => {
                const user = requireUser(context);
                return postService.createPost(CreatePostSchema.parse(args), user.id!);
            },
        },
    },
});

const schema = new GraphQLSchema({query, mutation});

export const graphqlHandler = createHandler<GraphQLContext>({
    schema,
    context: req => {
        const authorization = req.raw.headers.authorization;
        const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
        if (!token) return {user: null};
        try {
            const payload = verifyToken(token);
            return {user: typeof payload === "string" ? null : payload as IUserPayload};
        } catch {
            return {user: null};
        }
    },
});
