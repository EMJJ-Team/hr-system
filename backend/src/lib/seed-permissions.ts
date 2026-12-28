import { PERMISSIONS_SEED, ROLES_SEED } from "@/constants/permissions";
import { Permission, Role } from "@/models";

let seedPromise: Promise<void> | null = null;

const LEGACY_PROFILE_CODES = ["users_view_department", "users_view_all"];
const LEGACY_VIEW_CODES = ["users_view_directory", ...LEGACY_PROFILE_CODES];

/** Хуучин харах эрхүүдийг users_view_list, users_view_profile болгож шилжүүлнэ. */
async function migrateLegacyViewCodes() {
  await Role.updateMany(
    { permissionCodes: { $in: LEGACY_VIEW_CODES } },
    { $addToSet: { permissionCodes: "users_view_list" } }
  );
  await Role.updateMany(
    { permissionCodes: { $in: LEGACY_PROFILE_CODES } },
    { $addToSet: { permissionCodes: "users_view_profile" } }
  );
  await Role.updateMany(
    { permissionCodes: { $in: LEGACY_VIEW_CODES } },
    { $pull: { permissionCodes: { $in: LEGACY_VIEW_CODES } } }
  );
  await Permission.deleteMany({ code: { $in: LEGACY_VIEW_CODES } });
}

async function runSeed() {
  await migrateLegacyViewCodes();

  await Permission.bulkWrite(
    PERMISSIONS_SEED.map((p) => ({
      updateOne: {
        filter: { code: p.code },
        update: {
          $set: {
            name: p.name,
            category: p.category,
            module: p.module,
            order: p.order,
          },
        },
        upsert: true,
      },
    }))
  );

  await Role.bulkWrite(
    ROLES_SEED.map((r) => ({
      updateOne: {
        filter: { code: r.code },
        update: {
          $set: { description: r.description },
          $setOnInsert: {
            code: r.code,
            name: r.name,
            permissionCodes: r.permissionCodes,
            isSystem: true,
          },
        },
        upsert: true,
      },
    }))
  );
}

export async function ensurePermissionsAndRolesSeeded(force = false): Promise<void> {
  if (force || !seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}
