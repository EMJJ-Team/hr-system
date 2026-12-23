import { PERMISSIONS_SEED, ROLES_SEED } from "@/constants/permissions";
import { Permission, Role } from "@/models";

let seedPromise: Promise<void> | null = null;

async function runSeed() {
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
          $setOnInsert: {
            code: r.code,
            name: r.name,
            description: r.description,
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
