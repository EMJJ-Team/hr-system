import { Types } from "mongoose";
import { ensureDbConnected } from "@/database";
import { requireAnyPermission } from "@/lib/check-permission";
import { User } from "@/models/User";

export const deleteUser = async (
  _parent: unknown,
  { userId }: { userId: string },
  context: Context
) => {
  await requireAnyPermission(
    context.userId,
    ["users_delete"],
    "Танд ажилтан устгах эрх байхгүй байна"
  );

  if (context.userId === userId) {
    throw new Error("Өөрийн бүртгэлийг устгах боломжгүй");
  }

  if (!Types.ObjectId.isValid(userId)) {
    throw new Error("Invalid user id");
  }

  await ensureDbConnected();

  const deleted = await User.findByIdAndDelete(userId);
  if (!deleted) {
    throw new Error("User not found");
  }

  return true;
};
