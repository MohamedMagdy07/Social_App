import {createHandler} from "graphql-http/lib/use/express";
import type {Request} from "express";
import jwt from "jsonwebtoken";
import {GraphQLError} from "graphql";
import {
    GraphQLBoolean,
    GraphQLID,
    GraphQLInt,
    GraphQLNonNull,
    GraphQLObjectType,
    GraphQLSchema,
    GraphQLString
} from "graphql/type";
import {GQLUserType} from "../user/graphql/user.type";
import {container} from "../../common/lib/di/container";
import {TOKENS} from "../../common/lib/di/tokens";
import {env} from "../../common/lib/config/env";
import type {IUserPayload} from "../../common/lib/interfaces/userPayload.interface";
import type {UserRepository} from "../user/repository/user.repository";
import type {AuthService} from "../auth/service/auth.service";
import {userNotExists} from "../user/error";
import {verifyToken} from "../auth/utils/token";

interface GraphQLContext extends Record<PropertyKey, unknown> {
    user: IUserPayload | null;
}

const userRepository = container.resolve<UserRepository>(TOKENS.UserRepository);
const authService = container.resolve<AuthService>(TOKENS.AuthService);


const query = new GraphQLObjectType({
    name: "RootQuery",
    fields: {
        user: {
            type: GQLUserType,
            args: {id: {type: GraphQLID}},
            resolve: async (_parent, args: {id?: string}, context: GraphQLContext) => {
                if (!context.user?.id) {
                    throw new GraphQLError("Authentication required", {
                        extensions: {code: "UNAUTHENTICATED"},
                    });
                }

                const user = await userRepository.getOne({_id: args.id ?? context.user.id});
                if (!user) throw userNotExists;
                return user;
            },
        },
    }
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
                gender: {type: new GraphQLNonNull(GraphQLInt)},
            },
            resolve: (_parent, args) => authService.register(args),
        },
    }
})

const schema = new GraphQLSchema({
    query,
    mutation
});

export const graphqlHandler = createHandler<GraphQLContext>({
    schema,
    context: (req ) => {
        const token =  req.raw.headers.authorization;

        if (!token) return {user: null};
        try {
            const payload = verifyToken(token);
            return {user: typeof payload === "string" ? null : payload as IUserPayload};
        } catch {
            return {user: null};
        }
    },
});
