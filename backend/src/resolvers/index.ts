import type { Resolvers } from "@/types/generated";
import { userQueries } from "./queries";
import { userMutations } from "./mutations";

export const resolvers: Resolvers = {
  Query: {
    ...userQueries,
  },
  Mutation: {
    ...userMutations,
  },
};
