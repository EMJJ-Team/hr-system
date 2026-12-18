import type { MutationResolvers } from "@/types/generated";
import { ensureDbConnected } from "@/database";
import { User } from "@/models/User";
import { comparePassword, signToken } from "@/lib/auth";
import { toGraphQLUser } from "@/utils/utils";

export const login: MutationResolvers["login"] = async (
  _parent,
  { email, password }
) => {
  await ensureDbConnected();

  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  }).select("+password");

  if (!user?.password) {
    throw new Error("Invalid email or password");
  }

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) {
    throw new Error("Invalid email or password");
  }

  return {
    token: signToken(user._id.toString()),
    user: toGraphQLUser(user),
  };
};