import { Types } from "mongoose";
import type { MutationResolvers } from "@/types/generated";
import { ensureDbConnected } from "@/database";
import { requireAnyPermission } from "@/lib/check-permission";
import { Department, User } from "@/models";
import { toGraphQLUser } from "@/utils/utils";

export const assignUserDepartment: MutationResolvers["assignUserDepartment"] = async (
  _parent,
  { userId, departmentId },
  context
) => {
  if (!context.userId) {
    throw new Error("Нэвтрэх шаардлагатай");
  }

  await ensureDbConnected();

  if (context.userId !== userId) {
    await requireAnyPermission(
      context.userId,
      ["users_assign_department", "users_update"],
      "Танд бусдын алба, албан тушаалыг засах эрх байхгүй байна"
    );
  }

  if (!Types.ObjectId.isValid(userId)) {
    throw new Error("Invalid user id");
  }

  let deptObjectId: Types.ObjectId | null = null;
  if (departmentId) {
    if (!Types.ObjectId.isValid(departmentId)) {
      throw new Error("Invalid department id");
    }
    const dept = await Department.findById(departmentId);
    if (!dept) {
      throw new Error("Department not found");
    }
    deptObjectId = dept._id;
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { departmentId: deptObjectId } },
    { new: true }
  ).lean();

  if (!user) {
    throw new Error("User not found");
  }

  return toGraphQLUser(user);
};
