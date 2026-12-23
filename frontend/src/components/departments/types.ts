import type { GetDepartmentsQuery, GetUsersQuery } from "@/generated";

export type DeptItem = GetDepartmentsQuery["getDepartments"][number];
export type UserItem = GetUsersQuery["getUsers"][number];
export type CreateKind = "DIRECTION" | "UNIT" | "POSITION";
export type ChildUnitType = "ALBA" | "TASAG";

export type FormState = {
  name: string;
  description: string;
  parentId: string | null;
  kind: CreateKind;
  unitType: ChildUnitType;
};

export type UnitTreeNode = {
  unit: DeptItem;
  positions: DeptItem[];
};

export type DirectionTreeNode = {
  dir: DeptItem;
  units: UnitTreeNode[];
};

export type DeletingTarget = {
  dept: DeptItem;
  descendantCount: number;
};

export const emptyForm: FormState = {
  name: "",
  description: "",
  parentId: null,
  kind: "DIRECTION",
  unitType: "ALBA",
};

export function getUnitLabel(unitType: string, hasParent: boolean) {
  if (!hasParent || unitType === "DIRECTION") return "Чиглэл";
  if (unitType === "POSITION") return "Албан тушаал";
  return unitType === "TASAG" ? "Тасаг" : "Алба";
}

export function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message;
  return "Алдаа гарлаа. Дахин оролдоно уу.";
}
