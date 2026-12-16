import "dotenv/config";
import { createApp } from "../../apps/api/src/app";
import { Database } from "../../apps/api/src/database";
import { requireDevelopment } from "../../packages/validation";
import { health } from "../../packages/api-client";
import { healthPath } from "../../packages/contracts";
test.each([true, false])(
  "database reachable %s",
  async (available) => {
    requireDevelopment(process.env.DATABASE_URL!);
    const app = await createApp({
      ...process.env,
      DATABASE_URL: available
        ? process.env.DATABASE_URL
        : "postgresql://localhost:1/unreachable",
    });
    try {
      await app.listen(0, "127.0.0.1");
      const url = await app.getUrl();
      expect(await health(url, "live")).toEqual({ status: "ok" });
      const res = await fetch(url + healthPath + "/ready", {
        headers: { Origin: "https://example.org" },
      });
      expect(res.status).toBe(available ? 200 : 503);
      expect(res.headers.get("x-request-id")).toBeTruthy();
      expect(res.headers.get("x-content-type-options")).toBe("nosniff");
      expect(res.headers.has("access-control-allow-origin")).toBe(false);
      expect(
        (await (await fetch(url + "/api/docs-json")).json()).paths[
          healthPath + "/ready"
        ],
      ).toBeDefined();
      if (available)
        expect(
          await app
            .get(Database)
            .foundation.findUnique({ where: { id: "synthetic-probe" } }),
        ).toBeTruthy();
    } finally {
      await app.close();
    }
  },
  15000,
);
