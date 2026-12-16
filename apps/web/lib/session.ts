import { cookies } from "next/headers";
import { sessionName } from "../../../packages/contracts";
export async function identityApi(route: string, init: RequestInit = {}) {
  const raw = (await cookies()).get(sessionName)?.value;
  const headers = new Headers(init.headers);
  if (raw && /^[a-f0-9]{64}$/.test(raw))
    headers.set("cookie", sessionName + "=" + raw);
  return fetch("http://127.0.0.1:3001/api/v1/" + route, {
    ...init,
    headers,
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  }).catch(() => new Response(null, { status: 503 }));
}
