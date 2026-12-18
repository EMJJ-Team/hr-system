import type { MutationResolvers } from "@/types/generated";
import { ensureDbConnected } from "@/database";
import { Department } from "@/models";
import { toGraphQLDepartment } from "@/utils/utils";

export const createDepartment: MutationResolvers["createDepartment"] = async (
  _parent,
  { input }
) => {
  await ensureDbConnected();

  const name = input.name.trim();
  const description = input.description.trim();

  if (!name) {
    throw new Error("Department name is required");
  }

  const existing = await Department.findOne({ name });
  if (existing) {
    throw new Error("Department already exists");
  }

  const department = await Department.create({ name, description });

  return toGraphQLDepartment(department);
};