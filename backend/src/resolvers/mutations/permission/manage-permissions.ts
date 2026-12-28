import { Types } from "mongoose";
import { ensurePermissionsAndRolesSeeded } from "@/lib/seed-permissions";
import {
  isSuperAdmin,
  requireAnyPermission,
  requireCanGrantRoles,
} from "@/lib/check-permission";
import { Role, User } from "@/models";
import { toGraphQLUser } from "@/utils/utils";
import type { MutationResolvers } from "@/types/generated";

export const seedPermissions: MutationResolvers["seedPermissions"] = async () => {
  await ensurePermissionsAndRolesSeeded(true);
  return true;
};

function makeRoleCode(name: string): string {
  const base = name
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  const suffix = Date.now().toString(36).toUpperCase();
  return base ? `${base}_${suffix}` : `ROLE_${suffix}`;
}

export const createRole = async (
  _: unknown,
  {
    name,
    description,
    permissionCodes,
  }: { name: string; description?: string | null; permissionCodes: string[] },
  context: Context
) => {
  await requireAnyPermission(
    context.userId,
    ["roles_create"],
    "Танд эрхийн багц үүсгэх эрх байхгүй байна"
  );
  await ensurePermissionsAndRolesSeeded();
  const trimmedName = name.trim();
  if (!trimmedName) {
    throw new Error("Багцын нэр оруулна уу");
  }

  const code = makeRoleCode(trimmedName);
  const created = await Role.create({
    code,
    name: trimmedName,
    description: description?.trim() ?? "",
    permissionCodes: Array.from(new Set(permissionCodes)),
    isSystem: false,
  });

  return {
    id: created._id.toString(),
    code: created.code,
    name: created.name,
    description: created.description,
    permissionCodes: created.permissionCodes,
    isSystem: created.isSystem,
  };
};

export const deleteRole = async (
  _: unknown,
  { roleCode }: { roleCode: string },
  context: Context
) => {
  await requireAnyPermission(
    context.userId,
    ["roles_delete"],
    "Танд эрхийн багц устгах эрх байхгүй байна"
  );
  await ensurePermissionsAndRolesSeeded();
  const role = await Role.findOne({ code: roleCode });
  if (!role) {
    throw new Error("Эрхийн багц олдсонгүй");
  }
  if (role.isSystem) {
    throw new Error("Системийн үндсэн багцыг устгах боломжгүй");
  }

  await Role.deleteOne({ _id: role._id });
  await User.updateMany(
    { roleCodes: roleCode },
    { $pull: { roleCodes: roleCode } }
  );

  return true;
};

export const updateRolePermissions: MutationResolvers["updateRolePermissions"] = async (
  _,
  { roleCode, permissionCodes },
  context
) => {
  await requireAnyPermission(
    context.userId,
    ["roles_manage_permissions", "roles_update"],
    "Танд эрхийн багц засах эрх байхгүй байна"
  );
  await ensurePermissionsAndRolesSeeded();
  const role = await Role.findOneAndUpdate(
    { code: roleCode },
    { $set: { permissionCodes: Array.from(new Set(permissionCodes)) } },
    { new: true }
  ).lean();

  if (!role) {
    throw new Error(`Role not found: ${roleCode}`);
  }

  return {
    id: role._id.toString(),
    code: role.code,
    name: role.name,
    description: role.description,
    permissionCodes: role.permissionCodes,
    isSystem: role.isSystem,
  };
};

export const assignUserRoles: MutationResolvers["assignUserRoles"] = async (
  _,
  { userId, roleCodes },
  context
) => {
  await requireCanGrantRoles(context.userId, roleCodes);
  await ensurePermissionsAndRolesSeeded();
  if (!Types.ObjectId.isValid(userId)) {
    throw new Error("Invalid user id");
  }
  if ((await isSuperAdmin(userId)) && !(await isSuperAdmin(context.userId))) {
    throw new Error("Супер админы эрхийг зөвхөн супер админ өөрчилнө");
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { roleCodes: Array.from(new Set(roleCodes)) } },
    { new: true }
  ).lean();

  if (!user) {
    throw new Error("User not found");
  }

  return toGraphQLUser(user);
};
