import { healthPath, type Health } from "../contracts";
export async function health(
  origin: string,
  check: "live" | "ready",
  signal?: AbortSignal,
): Promise<Health> {
  const response = await fetch(origin + healthPath + "/" + check, {
    signal,
    cache: "no-store",
  });
  if (response.status === 503) return { status: "unavailable" };
  if (!response.ok || (await response.json()).status !== "ok")
    throw Error("Invalid health response");
  return { status: "ok" };
}
