import { config } from "dotenv";
import { requireDevelopment } from "./packages/validation";
config({ quiet: true });
import { defineConfig } from "prisma/config";
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  datasource: {
    url:
      process.env.DATABASE_URL === undefined
        ? undefined
        : requireDevelopment(process.env.DATABASE_URL),
  },
});
