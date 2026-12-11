import type { User as GraphQLUser } from "@/types/generated";
import type { IUser } from "@/models/User";

export function toGraphQLUser(user: IUser): GraphQLUser {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
  };
}

export function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
