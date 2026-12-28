import { ensurePermissionsAndRolesSeeded } from "@/lib/seed-permissions";
import { Permission, Role, User } from "@/models";
import type { QueryResolvers } from "@/types/generated";

const toGraphQLPermission = (p: {
  _id: { toString(): string };
  code: string;
  name: string;
  category: string;
  module: string;
  order: number;
}) => ({
  id: p._id.toString(),
  code: p.code,
  name: p.name,
  category: p.category,
  module: p.module,
  order: p.order,
});

const toGraphQLRole = (r: {
  _id: { toString(): string };
  code: string;
  name: string;
  description: string;
  permissionCodes: string[];
  isSystem: boolean;
}) => ({
  id: r._id.toString(),
  code: r.code,
  name: r.name,
  description: r.description,
  permissionCodes: r.permissionCodes,
  isSystem: r.isSystem,
});

export const getPermissions: QueryResolvers["getPermissions"] = async (_, { category, module }) => {
  await ensurePermissionsAndRolesSeeded();
  const filter: Record<string, string> = {};
  if (category) filter.category = category;
  if (module) filter.module = module;

  const docs = await Permission.find(filter).sort({ order: 1 }).lean();
  return docs.map(toGraphQLPermission);
};

export const getMenuPermissions: QueryResolvers["getMenuPermissions"] = async () => {
  await ensurePermissionsAndRolesSeeded();
  const docs = await Permission.find({ category: "SIDEBAR_MENU" }).sort({ order: 1 }).lean();
  return docs.map(toGraphQLPermission);
};

export const getMyPermissions: QueryResolvers["getMyPermissions"] = async (_, __, ctx) => {
  await ensurePermissionsAndRolesSeeded();

  if (!ctx.userId) {
    return [];
  }

  const user = await User.findById(ctx.userId).lean();
  const roleCodes =
    user?.roleCodes && user.roleCodes.length > 0 ? user.roleCodes : ["EMPLOYEE"];

  if (roleCodes.includes("SUPER_ADMIN")) {
    const docs = await Permission.find().sort({ order: 1 }).lean();
    return docs.map(toGraphQLPermission);
  }

  const roles = await Role.find({ code: { $in: roleCodes } }).lean();
  const allowedCodes = Array.from(new Set(roles.flatMap((r) => r.permissionCodes)));

  const docs = await Permission.find({ code: { $in: allowedCodes } })
    .sort({ order: 1 })
    .lean();

  return docs.map(toGraphQLPermission);
};

export const getRoles: QueryResolvers["getRoles"] = async () => {
  await ensurePermissionsAndRolesSeeded();
  const docs = await Role.find().sort({ createdAt: 1 }).lean();
  return docs.map(toGraphQLRole);
};
