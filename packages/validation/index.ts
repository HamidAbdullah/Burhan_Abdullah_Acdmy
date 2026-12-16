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
export function requireDevelopment(url: string) {
  const u = new URL(url);
  if (
    process.env.NODE_ENV === "production" ||
    !["localhost", "127.0.0.1"].includes(u.hostname) ||
    u.username !== "burhan_dev" ||
    u.pathname !== "/burhan_foundation" ||
    u.search
  )
    throw Error("Dedicated local development database required");
}
