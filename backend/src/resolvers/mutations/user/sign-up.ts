import type { MutationResolvers } from "@/types/generated";
import { ensureDbConnected } from "@/database";
import { User } from "@/models/User";
import { hashPassword, signToken } from "@/lib/auth";
import { toGraphQLUser } from "@/utils/utils";

export const signUp: MutationResolvers["signUp"] = async (
  _parent,
  { name, email, phone, password }
) => {
  await ensureDbConnected();

  const normalizedName = name.trim();
  const normalizedEmail = email.toLowerCase().trim();
  const normalizedPhone = (phone ?? "").trim();

  if (!normalizedName) {
    throw new Error("Name is required");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error("Invalid email address");
  }

  if (password.length < 6) {
    throw new Error("Password must be at least 6 characters");
  }

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new Error("Email is already registered");
  }

  const hashedPassword = await hashPassword(password);

  try {
    const user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      phone: normalizedPhone,
      password: hashedPassword,
    });

    return {
      token: signToken(user._id.toString()),
      user: toGraphQLUser(user),
    };
  } catch (error) {
    // Хоёр хүсэлт зэрэг ирвэл unique index давхцлыг барина
    if ((error as { code?: number }).code === 11000) {
      throw new Error("Email is already registered");
    }
    throw error;
  }
};