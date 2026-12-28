import { isValidObjectId } from "mongoose";
import type { MutationResolvers } from "@/types/generated";
import { ensureDbConnected } from "@/database";
import { isSuperAdmin, requireAnyPermission } from "@/lib/check-permission";
import { comparePassword, hashPassword } from "@/lib/auth";
import { User } from "@/models/User";
import { toGraphQLUser } from "@/utils/utils";

export const updateUser: MutationResolvers["updateUser"] = async (
  _parent,
  { userId, input },
  context
) => {
  if (!context.userId) {
    throw new Error("Нэвтрэх шаардлагатай");
  }

  if (!isValidObjectId(userId)) {
    throw new Error("Invalid user id");
  }

  await ensureDbConnected();

  const changesEmail = typeof input.email === "string";
  const changesPassword = typeof input.password === "string" && input.password !== "";
  const changesPersonal =
    typeof input.name === "string" || typeof input.phone === "string";

  if (context.userId !== userId) {
    if (changesPassword) {
      await requireAnyPermission(
        context.userId,
        ["users_reset_password"],
        "Танд бусдын нууц үг шинэчлэх эрх байхгүй байна"
      );
      // Супер админы бүртгэлийг булаан авахаас хамгаална.
      if ((await isSuperAdmin(userId)) && !(await isSuperAdmin(context.userId))) {
        throw new Error("Супер админы нууц үгийг зөвхөн супер админ шинэчилнэ");
      }
    }
    if (changesEmail) {
      await requireAnyPermission(
        context.userId,
        ["users_update"],
        "Танд бусдын и-мэйл өөрчлөх эрх байхгүй байна"
      );
    }
    if (changesPersonal || !changesPassword) {
      await requireAnyPermission(
        context.userId,
        ["users_update", "users_update_personal"],
        "Танд бусдын мэдээлэл засах эрх байхгүй байна"
      );
    }
  } else {
    if (changesPersonal || changesEmail) {
      await requireAnyPermission(
        context.userId,
        ["profile_update_own"],
        "Танд өөрийн профайл засах эрх байхгүй байна"
      );
    }
    if (changesPassword) {
      await requireAnyPermission(
        context.userId,
        ["profile_change_password"],
        "Танд өөрийн нууц үг солих эрх байхгүй байна"
      );
      const self = await User.findById(userId).select("+password");
      if (!self) throw new Error("User not found");
      if (
        !input.currentPassword ||
        !(await comparePassword(input.currentPassword, self.password))
      ) {
        throw new Error("Одоогийн нууц үг буруу байна");
      }
    }
  }

  const updates: Record<string, string> = {};
  if (typeof input.name === "string") {
    const name = input.name.trim();
    if (!name) throw new Error("Нэр оруулна уу");
    updates.name = name;
  }
  if (typeof input.phone === "string") {
    updates.phone = input.phone.trim();
  }
  if (typeof input.email === "string") {
    const email = input.email.toLowerCase().trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("И-мэйл буруу байна");
    }
    const duplicate = await User.findOne({ email, _id: { $ne: userId } });
    if (duplicate) {
      throw new Error("Энэ и-мэйл бүртгэлтэй байна");
    }
    updates.email = email;
  }
  if (typeof input.password === "string" && input.password) {
    if (input.password.length < 6) {
      throw new Error("Нууц үг дор хаяж 6 тэмдэгттэй байх ёстой");
    }
    updates.password = await hashPassword(input.password);
  }

  if (Object.keys(updates).length === 0) {
    const existing = await User.findById(userId);
    if (!existing) throw new Error("User not found");
    return toGraphQLUser(existing);
  }

  try {
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true }
    );

    if (!user) {
      throw new Error("User not found");
    }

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
