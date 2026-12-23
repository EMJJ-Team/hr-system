import { ensureDbConnected } from "@/database";
import { Department } from "@/models";
import { toGraphQLDepartment } from "@/utils/utils";

export const getDepartments = async () => {
  await ensureDbConnected();
  const docs = await Department.find().sort({ createdAt: 1 }).lean();
  return docs.map(toGraphQLDepartment);
};

export const getDepartmentById = async (_: unknown, { id }: { id: string }) => {
  await ensureDbConnected();
  const department = await Department.findById(id).lean();
  if (!department) {
    throw new Error("Department not found");
  }
  return toGraphQLDepartment(department);
};
