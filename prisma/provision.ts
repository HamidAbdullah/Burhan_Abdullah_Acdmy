import "dotenv/config";
import { Database } from "../apps/api/src/database";
import {
  Emulator,
  enableIdentity,
  provider,
} from "../apps/api/src/identity/emulator";
import { audit } from "../apps/api/src/identity/access";
import { environment } from "../packages/validation";

export async function bootstrap(
  db: Database,
  userId: string,
  authorized: boolean,
) {
  if (!authorized) throw Error("Local operator confirmation required");
  const user = await db.user.findFirstOrThrow({
    where: { id: userId, provider, state: "ACTIVE", verifiedAt: { not: null } },
  });
  const principal = await new Emulator().current(user.subject);
  if (!principal.email.endsWith("@example.test"))
    throw Error("Synthetic account required");
  await db.$transaction(
    async (tx) => {
      const role = await tx.role.findUniqueOrThrow({
        where: { code: "superAdmin" },
        include: { users: true },
      });
      if (role.users.length) {
        if (role.users.length !== 1 || role.users[0].userId !== userId)
          throw Error("Administrator already provisioned");
      } else {
        await tx.userRole.create({ data: { roleId: role.id, userId } });
        await audit(tx, "bootstrap.assigned", userId, role.id);
      }
      await tx.session.deleteMany({ where: { userId } });
      await audit(tx, "session.revoked", userId);
    },
    { isolationLevel: "Serializable" },
  );
}
if (require.main === module) {
  const config = environment.parse(process.env);
  if (!enableIdentity(process.env, config.WEB_ORIGIN))
    throw Error("Local emulator required");
  const db = new Database(config.DATABASE_URL);
  bootstrap(
    db,
    process.argv[3],
    process.argv[2] === "--authorize-local-admin" && !!process.argv[3],
  )
    .catch(() => {
      console.error("Local provisioning denied or failed");
      process.exitCode = 1;
    })
    .finally(() => db.$disconnect());
}
