import type { PrismaClient } from "@prisma/client";
import { staffRoles } from "../packages/contracts";
export const matrix: Record<string, string[]> = {
  ...Object.fromEntries(staffRoles.map((role) => [role, []])),
  superAdmin: ["admin", "invite", "status", "consent", "assign"],
  executiveAdmin: ["admin", "invite"],
  teacher: ["teacher", "assigned"],
  adultStudent: ["student"],
  guardian: ["parent", "linked"],
  childStudent: [],
};
export async function seedRoles(db: PrismaClient) {
  await db.$transaction(
    async (tx) => {
      for (const [code, permissions] of Object.entries(matrix)) {
        const role = await tx.role.upsert({
          where: { code },
          create: { code },
          update: {},
        });
        const approved: string[] = [];
        for (const permission of permissions) {
          const { id } = await tx.permission.upsert({
            where: { code: permission },
            create: { code: permission },
            update: {},
          });
          const key = { roleId: role.id, permissionId: id };
          await tx.rolePermission.upsert({
            where: { roleId_permissionId: key },
            create: key,
            update: {},
          });
          approved.push(id);
        }
        const removed = await tx.rolePermission.deleteMany({
          where: { roleId: role.id, permissionId: { notIn: approved } },
        });
        if (removed.count)
          await tx.auditEvent.create({
            data: { event: "permission.reconciled", targetId: role.id },
          });
      }
    },
    { timeout: 30000 },
  );
}
