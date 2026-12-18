import { Department } from "../../../models";

export const getDepartments = async (): Promise<typeof Department[]> => {
  return Department.find();
};

export const getDepartmentById = async (
  _: unknown,
  { id }: { id: string }
): Promise<typeof Department> => {
  const department = await Department.findById(id);
  if (!department) {
    throw new Error("Department not found");
  }
  return department as unknown as typeof Department ;
};