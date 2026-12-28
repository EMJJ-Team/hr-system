import { Types } from "mongoose";
import type { MutationResolvers } from "@/types/generated";
import { ensureDbConnected } from "@/database";
import { requireAnyPermission } from "@/lib/check-permission";
import { Department } from "@/models";
import { toGraphQLDepartment } from "@/utils/utils";

export const createDepartment: MutationResolvers["createDepartment"] = async (
  _parent,
  { input },
  context
) => {
  await requireAnyPermission(
    context.userId,
    ["departments_create"],
    "Танд алба / хэлтэс нэмэх эрх байхгүй байна"
  );
  await ensureDbConnected();

  const name = input.name.trim();
  const description = (input.description ?? "").trim();

  if (!name) {
    throw new Error("Department name is required");
  }

  let parentObjectId: Types.ObjectId | null = null;
  if (input.parentId) {
    if (!Types.ObjectId.isValid(input.parentId)) {
      throw new Error("Invalid parent department id");
    }
    const parentDept = await Department.findById(input.parentId);
    if (!parentDept) {
      throw new Error("Parent department not found");
    }
    parentObjectId = parentDept._id;
  }

  const existing = await Department.findOne({ name, parentId: parentObjectId });
  if (existing) {
    throw new Error("Department already exists");
  }

  const unitType = parentObjectId
    ? input.unitType === "POSITION"
      ? "POSITION"
      : input.unitType === "TASAG"
        ? "TASAG"
        : "ALBA"
    : "DIRECTION";

  const department = await Department.create({
    name,
    description,
    parentId: parentObjectId,
    unitType,
  });

  return toGraphQLDepartment(department);
};
