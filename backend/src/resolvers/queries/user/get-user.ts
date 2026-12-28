import type { QueryResolvers } from "@/types/generated";
import { isValidObjectId } from "mongoose";
import { ensureDbConnected } from "@/database";
import { requireAnyPermission } from "@/lib/check-permission";
import { User } from "@/models/User";
import { toGraphQLUser } from "@/utils/utils";

export const getUsers: QueryResolvers["getUsers"] = async (_parent, _args, context) => {
  await requireAnyPermission(
    context.userId,
    ["users_view_list"],
    "Танд ажилтны жагсаалт харах эрх байхгүй байна"
  );
  await ensureDbConnected();
  const users = await User.find().sort({ createdAt: -1 }).lean();
  return users.map(toGraphQLUser);
};

export const getUserById: QueryResolvers["getUserById"] = async (
  _parent,
  { userId },
  context
) => {
  if (!isValidObjectId(userId)) {
    throw new Error("Invalid user id");
  }

  await ensureDbConnected();

  if (!context.userId) {
    throw new Error("Нэвтрэх шаардлагатай");
  }

  if (context.userId !== userId) {
    await requireAnyPermission(
      context.userId,
      ["users_view_profile"],
      "Танд бусдын профайл харах эрх байхгүй байна"
    );
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new Error("User not found");
  }

  return toGraphQLUser(user);
};