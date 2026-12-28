import type { MutationResolvers } from "@/types/generated";
import { isValidObjectId } from "mongoose";
import { ensureDbConnected } from "@/database";
import { User } from "@/models/User";
import { Department } from "@/models/Department";
import { hashPassword } from "@/lib/auth";
import { requireAnyPermission, requireCanGrantRoles } from "@/lib/check-permission";
import { toGraphQLUser } from "@/utils/utils";

export const createUser: MutationResolvers["createUser"] = async (
  _parent,
  { input },
  context
) => {
  await requireAnyPermission(
    context.userId,
    ["users_create"],
    "Танд ажилтан нэмэх эрх байхгүй байна"
  );

  const roleCodes =
    Array.isArray(input.roleCodes) && input.roleCodes.length > 0
      ? Array.from(new Set(input.roleCodes))
      : ["EMPLOYEE"];
  // Үндсэн EMPLOYEE-ээс өөр багц өгөхөд багц оноох эрх шаардана.
  if (roleCodes.some((code) => code !== "EMPLOYEE")) {
    await requireCanGrantRoles(context.userId, roleCodes);
  }

  await ensureDbConnected();

  const name = input.name.trim();
  const email = input.email.toLowerCase().trim();
  const phone = (input.phone ?? "").trim();

  if (!name) throw new Error("Нэр оруулна уу");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("И-мэйл буруу байна");
  }
  if (input.password.length < 6) {
    throw new Error("Нууц үг дор хаяж 6 тэмдэгттэй байх ёстой");
  }

  let departmentId = null;
  if (input.departmentId) {
    if (!isValidObjectId(input.departmentId)) throw new Error("Алба олдсонгүй");
    const department = await Department.findById(input.departmentId);
    if (!department) throw new Error("Алба олдсонгүй");
    departmentId = department._id;
  }

  try {
    const hashed = await hashPassword(input.password);
    const user = await User.create({
      name,
      email,
      phone,
      password: hashed,
      departmentId,
      roleCodes,
    });
    return toGraphQLUser(user);
  } catch (error: unknown) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code: number }).code === 11000
    ) {
      throw new Error("Энэ и-мэйл бүртгэлтэй байна");
    }
    throw error;
  }
};