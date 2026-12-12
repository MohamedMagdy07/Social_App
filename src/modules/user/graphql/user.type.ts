import {GraphQLBoolean, GraphQLID, GraphQLInt, GraphQLObjectType, GraphQLString} from "graphql/type";

export const GQLUserType = new GraphQLObjectType({
    name: "UserQuery",
    fields: {
        id: {type: GraphQLID},
        userName: {type: GraphQLString},
        email: {type: GraphQLString},
        isVerified: {type: GraphQLBoolean},
        profilePicPath: {type: GraphQLString},
        age: {
            type: GraphQLInt,
            resolve: user => {
                if (!user.dateOfBirth) return null;
                const birthDate = new Date(user.dateOfBirth);
                const today = new Date();
                let age = today.getFullYear() - birthDate.getFullYear();
                const beforeBirthday = today.getMonth() < birthDate.getMonth() ||
                    (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate());
                if (beforeBirthday) age -= 1;
                return age;
            },
        }
    }
})
