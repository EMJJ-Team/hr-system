import type { QueryResolvers } from "@/types/generated";
import { isValidObjectId } from "mongoose";
import { ensureDbConnected } from "@/database";
import { User } from "@/models/User";
import { toGraphQLUser } from "@/utils/utils";

export const getUsers: QueryResolvers["getUsers"] = async () => {
  await ensureDbConnected();
  const users = await User.find().sort({ createdAt: -1 }).lean();
  return users.map(toGraphQLUser);
};

export const getUserById: QueryResolvers["getUserById"] = async (
  _parent,
  { userId }
) => {
  if (!isValidObjectId(userId)) {
    throw new Error("Invalid user id");
  }

  await ensureDbConnected();

  const user = await User.findById(userId);
  if (!user) {
    throw new Error("User not found");
  }

  return toGraphQLUser(user);
};