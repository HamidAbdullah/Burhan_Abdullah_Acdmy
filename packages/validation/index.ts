import { z } from "zod";
export const environment = z.object({
  DATABASE_URL: z
    .string()
    .url()
    .regex(/^postgres(ql)?:\/\//),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  WEB_ORIGIN: z
    .url()
    .refine((s) => new URL(s).origin === s && /^https?:/.test(s))
    .default("http://localhost:3000"),
});

// Match the entire input before URL parsing can normalize ambiguous paths or hosts.
const localTarget =
  /^postgres(?:ql)?:\/\/burhan_dev:(?:[A-Za-z0-9._~-]|%[0-9a-fA-F]{2})+@(?:localhost|127\.0\.0\.1):(?:5432|55432)\/burhan_foundation$/;
export function requireDevelopment(
  url: string | undefined,
  mode = process.env.NODE_ENV,
) {
  if (
    (mode !== undefined && mode !== "development" && mode !== "test") ||
    !url ||
    !localTarget.test(url)
  ) {
    throw new Error("Dedicated local development database required");
  }
  return url.replace("@localhost:", "@127.0.0.1:");
}
