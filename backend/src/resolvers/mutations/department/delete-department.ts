import { Types } from "mongoose";
import type { MutationResolvers } from "@/types/generated";
import { ensureDbConnected } from "@/database";
import { requireAnyPermission } from "@/lib/check-permission";
import { Department, User } from "@/models";

export const deleteDepartment: MutationResolvers["deleteDepartment"] = async (
  _parent,
  { id },
  context
) => {
  await requireAnyPermission(
    context.userId,
    ["departments_delete"],
    "Танд алба / хэлтэс устгах эрх байхгүй байна"
  );
  await ensureDbConnected();

  if (!Types.ObjectId.isValid(id)) {
    throw new Error("Invalid department id");
  }

  const department = await Department.findById(id);
  if (!department) {
    throw new Error("Department not found");
  }

  const deletedIds: Types.ObjectId[] = [department._id];
  let frontier: Types.ObjectId[] = [department._id];

  while (frontier.length > 0) {
    const children = await Department.find(
      { parentId: { $in: frontier } },
      { _id: 1 }
    ).lean();
    frontier = children.map((c) => c._id);
    deletedIds.push(...frontier);
  }

  await Department.deleteMany({ _id: { $in: deletedIds } });
  await User.updateMany(
    { departmentId: { $in: deletedIds } },
    { $set: { departmentId: null } }
  );

  return true;
};
