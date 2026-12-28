import { PERMISSIONS_SEED } from "@/constants/permissions";
import { ensurePermissionsAndRolesSeeded } from "@/lib/seed-permissions";
import { Role, User } from "@/models";

export async function isSuperAdmin(userId?: string | null): Promise<boolean> {
  if (!userId) return false;
  const user = await User.findById(userId, { roleCodes: 1 }).lean();
  return Boolean(user?.roleCodes?.includes("SUPER_ADMIN"));
}

export async function getUserPermissionCodes(userId?: string | null): Promise<Set<string>> {
  if (!userId) return new Set();
  await ensurePermissionsAndRolesSeeded();

  const user = await User.findById(userId, { roleCodes: 1 }).lean();
  if (!user) return new Set();

  const roleCodes =
    Array.isArray(user.roleCodes) && user.roleCodes.length > 0
      ? user.roleCodes
      : ["EMPLOYEE"];

  if (roleCodes.includes("SUPER_ADMIN")) {
    return new Set(PERMISSIONS_SEED.map((p) => p.code));
  }

  const roles = await Role.find({ code: { $in: roleCodes } }, { permissionCodes: 1 }).lean();
  const codes = new Set<string>();
  for (const role of roles) {
    for (const code of role.permissionCodes) {
      codes.add(code);
    }
  }
  return codes;
}

/** Багц оноох эрхийг шалгана. SUPER_ADMIN багцыг зөвхөн супер админ онооно. */
export async function requireCanGrantRoles(
  userId: string | null | undefined,
  roleCodes: string[]
): Promise<void> {
  await requireAnyPermission(
    userId,
    ["users_assign_role"],
    "Танд эрхийн багц оноох эрх байхгүй байна"
  );
  if (roleCodes.includes("SUPER_ADMIN") && !(await isSuperAdmin(userId))) {
    throw new Error("Супер админ эрхийг зөвхөн супер админ оноож чадна");
  }
}

export async function requireAnyPermission(
  userId: string | null | undefined,
  requiredCodes: string[],
  errorMessage = "Танд энэ үйлдлийг хийх эрх байхгүй байна"
): Promise<void> {
  if (!userId) {
    throw new Error("Нэвтрэх шаардлагатай");
  }
  const perms = await getUserPermissionCodes(userId);
  const allowed = requiredCodes.some((code) => perms.has(code));
  if (!allowed) {
    throw new Error(errorMessage);
  }
}
