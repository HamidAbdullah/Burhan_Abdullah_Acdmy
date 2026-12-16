import "dotenv/config";
import { Database } from "../apps/api/src/database";
import { environment, requireDevelopment } from "../packages/validation";
const url = environment.parse(process.env).DATABASE_URL;
requireDevelopment(url);
const db = new Database(url);
db.foundation
  .upsert({
    where: { id: "synthetic-probe" },
    create: { id: "synthetic-probe" },
    update: {},
  })
  .finally(() => db.$disconnect());
