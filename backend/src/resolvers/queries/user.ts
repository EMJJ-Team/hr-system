import type { QueryResolvers } from "@/types/generated";
import { ensureDbConnected } from "@/database";
import { User, type IUser } from "@/models/User";
import { escapeRegExp, toGraphQLUser } from "../utils";

export const userQueries: QueryResolvers = {
  me: async (_parent, _args, context) => {
    if (!context.userId) return null;
    await ensureDbConnected();
    const user = await User.findById(context.userId);
    return user ? toGraphQLUser(user) : null;
  },
  users: async () => {
    await ensureDbConnected();
    const users = await User.find().sort({ createdAt: -1 }).lean();
    return users.map((u) => toGraphQLUser(u as unknown as IUser));
  },
  user: async (_parent, { id }) => {
    await ensureDbConnected();
    const user = await User.findById(id);
    if (!user) throw new Error("User not found");
    return toGraphQLUser(user);
  },
  searchUsers: async (_parent, { keyword }) => {
    await ensureDbConnected();
    const pattern = new RegExp(escapeRegExp(keyword), "i");
    const users = await User.find({
      $or: [{ name: pattern }, { email: pattern }],
    })
      .sort({ createdAt: -1 })
      .lean();
    return users.map((u) => toGraphQLUser(u as unknown as IUser));
  },
};
