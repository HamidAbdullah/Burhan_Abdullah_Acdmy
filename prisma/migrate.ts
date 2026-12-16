import { execFileSync } from "node:child_process";
import { config } from "dotenv";
import { requireDevelopment } from "../packages/validation";

export function migrate(env: NodeJS.ProcessEnv, run = execFileSync) {
  const url = requireDevelopment(env.DATABASE_URL, env.NODE_ENV);
  run(
    process.execPath,
    ["node_modules/prisma/build/index.js", "migrate", "deploy"],
    {
      stdio: "inherit",
      env: {
        PATH: env.PATH,
        HOME: env.HOME,
        NODE_ENV: env.NODE_ENV,
        DATABASE_URL: url,
      },
    },
  );
}

if (require.main === module) {
  config({ quiet: true });
  try {
    migrate(process.env);
  } catch {
    console.error(
      "Development migration failed. Check the local target and migration status.",
    );
    process.exitCode = 1;
  }
}
