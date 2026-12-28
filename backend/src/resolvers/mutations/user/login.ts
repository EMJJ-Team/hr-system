import type { MutationResolvers } from "@/types/generated";
import { ensureDbConnected } from "@/database";
import { ensurePermissionsAndRolesSeeded } from "@/lib/seed-permissions";
import { Role } from "@/models";
import { User } from "@/models/User";
import { comparePassword, signToken } from "@/lib/auth";
import { toGraphQLUser } from "@/utils/utils";

export const login: MutationResolvers["login"] = async (
  _parent,
  { email, password }
) => {
  await ensureDbConnected();
  await ensurePermissionsAndRolesSeeded();

  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  }).select("+password");

  if (!user?.password) {
    throw new Error("Invalid email or password");
  }

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) {
    throw new Error("Invalid email or password");
  }

  const roleCodes = Array.isArray(user.roleCodes) ? user.roleCodes : [];
  if (roleCodes.length === 0) {
    throw new Error("Нэвтрэх эрхээ авна уу");
  }

  const roles = await Role.find(
    { code: { $in: roleCodes } },
    { permissionCodes: 1 }
  ).lean();
  const hasAnyPermission = roles.some(
    (role) => Array.isArray(role.permissionCodes) && role.permissionCodes.length > 0
  );

  if (!hasAnyPermission) {
    throw new Error("Нэвтрэх эрхээ авна уу");
  }

  return {
    token: signToken(user._id.toString()),
    user: toGraphQLUser(user),
  };
};