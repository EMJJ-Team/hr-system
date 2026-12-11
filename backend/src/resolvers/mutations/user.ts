import type { MutationResolvers } from "@/types/generated";
import { ensureDbConnected } from "@/database";
import { User } from "@/models/User";
import { comparePassword, hashPassword, signToken } from "@/lib/auth";
import { toGraphQLUser } from "../utils";

export const userMutations: MutationResolvers = {
  signUp: async (_parent, { name, email, password }) => {
    await ensureDbConnected();
    if (password.length < 6) {
      throw new Error("Password must be at least 6 characters");
    }
    try {
      const hashed = await hashPassword(password);
      const user = await User.create({ name, email, password: hashed });
      return {
        token: signToken(user._id.toString()),
        user: toGraphQLUser(user),
      };
    } catch (error: unknown) {
      if (error && typeof error === "object" && "code" in error && (error as { code: number }).code === 11000) {
        throw new Error("Email already exists");
      }
      throw error;
    }
  },
  login: async (_parent, { email, password }) => {
    await ensureDbConnected();
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
    if (!user?.password) throw new Error("Invalid email or password");
    const ok = await comparePassword(password, user.password);
    if (!ok) throw new Error("Invalid email or password");
    return {
      token: signToken(user._id.toString()),
      user: toGraphQLUser(user),
    };
  },
  createUser: async (_parent, { name, email }) => {
    await ensureDbConnected();
    try {
      const hashed = await hashPassword("changeme123");
      const user = await User.create({ name, email, password: hashed });
      return toGraphQLUser(user);
    } catch (error: unknown) {
      if (error && typeof error === "object" && "code" in error && (error as { code: number }).code === 11000) {
        throw new Error("Email already exists");
      }
      throw error;
    }
  },
};
