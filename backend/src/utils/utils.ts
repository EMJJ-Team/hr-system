import type {
  User as GraphQLUser,
  Department as GraphQLDepartment,
} from "@/types/generated";

type WithId = { _id: { toString(): string } };
type DateLike = Date | string;

const toISO = (value: DateLike) => new Date(value).toISOString();

export function toGraphQLUser(
  user: WithId & {
    name: string;
    email: string;
    departmentId?: { toString(): string } | null;
    createdAt: DateLike;
  }
): GraphQLUser {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    departmentId: user.departmentId ? user.departmentId.toString() : null,
    createdAt: toISO(user.createdAt),
  };
}

export function toGraphQLDepartment(
  department: WithId & {
    name: string;
    description: string;
    parentId?: { toString(): string } | null;
    unitType?: string | null;
    createdAt: DateLike;
    updatedAt: DateLike;
  }
): GraphQLDepartment {
  return {
    id: department._id.toString(),
    name: department.name,
    description: department.description,
    parentId: department.parentId ? department.parentId.toString() : null,
    unitType:
      department.unitType ?? (department.parentId ? "ALBA" : "DIRECTION"),
    createdAt: toISO(department.createdAt),
    updatedAt: toISO(department.updatedAt),
  } as GraphQLDepartment;
}

export function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}