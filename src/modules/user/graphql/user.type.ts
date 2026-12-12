import {GraphQLBoolean, GraphQLID, GraphQLInt, GraphQLObjectType, GraphQLString} from "graphql/type";

export const GQLUserType = new GraphQLObjectType({
    name: "UserQuery",
    fields: {
        id: {type: GraphQLID},
        userName: {type: GraphQLString},
        email: {type: GraphQLString},
        isVerified: {type: GraphQLBoolean},
        age: {
            type: GraphQLInt
        }
    }
})
