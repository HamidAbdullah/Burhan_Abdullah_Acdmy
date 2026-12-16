import { seedRoles } from "./roles";
import "dotenv/config";
import { Database } from "../apps/api/src/database";
import { environment, requireDevelopment } from "../packages/validation";
const url = requireDevelopment(environment.parse(process.env).DATABASE_URL);
const db = new Database(url);
db.foundation
  .upsert({
    where: { id: "synthetic-probe" },
    create: { id: "synthetic-probe" },
    update: {},
  })
  .then(() => seedRoles(db))
  .finally(() => db.$disconnect());
