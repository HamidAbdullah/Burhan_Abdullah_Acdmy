import { actions } from "@/content/identity";
import { identityApi } from "@/lib/session";
async function handle(
  req: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const origin = req.headers.get("origin");
  if (
    !origin ||
    !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin) ||
    origin !== "http://" + req.headers.get("host") ||
    req.headers.get("x-academy") !== "1" ||
    req.headers.get("content-type") !== "application/json"
  )
    return new Response(null, { status: 403 });
  if (path.length !== 1 || !Object.hasOwn(actions, path[0]))
    return new Response(null, { status: 404 });
  const [method, route] = actions[path[0] as keyof typeof actions];
  if (req.method !== method) return new Response(null, { status: 405 });
  if (Number(req.headers.get("content-length") ?? Infinity) > 4096)
    return new Response(null, { status: 413 });
  const res = await identityApi(route, {
    method,
    body: await req.text(),
    headers: { origin, "x-academy": "1", "content-type": "application/json" },
  });
  const headers = new Headers({
    "Cache-Control": "private, no-store",
    "Content-Type": "application/json",
  });
  const cookie = res.headers.get("set-cookie");
  if (cookie) headers.set("set-cookie", cookie);
  return new Response(res.body, { headers, status: res.status });
}
export { handle as POST, handle as PATCH, handle as DELETE };
