import "dotenv/config";
import { createApp } from "./app";
createApp(process.env)
  .then((app) => app.listen(Number(process.env.PORT || 3001), "127.0.0.1"))
  .catch(() => {
    console.error("API startup failed. Check configuration.");
    process.exit(1);
  });
