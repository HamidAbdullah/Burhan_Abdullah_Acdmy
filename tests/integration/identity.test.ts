import "dotenv/config";
import { randomUUID } from "node:crypto";
import { createApp } from "../../apps/api/src/app";
import { Database } from "../../apps/api/src/database";
import { requireDevelopment } from "../../packages/validation";
import { digest } from "../../apps/api/src/identity/emulator";
import { bootstrap } from "../../prisma/provision";

jest.setTimeout(35000);
const origin = "http://localhost:3180";
const emulator = "http://127.0.0.1:9099";
let app: Awaited<ReturnType<typeof createApp>>, db: Database, url: string;
const created: string[] = [];
beforeAll(async () => {
  app = await createApp({
    DATABASE_URL: requireDevelopment(process.env.DATABASE_URL),
    WEB_ORIGIN: origin,
    NODE_ENV: "test",
    IDENTITY_MODE: "firebase-emulator",
  });
  await app.listen(0, "127.0.0.1");
  url = (await app.getUrl()) + "/api/v1/";
  db = app.get(Database);
});
afterAll(async () => {
  if (db) {
    await db.session.deleteMany({ where: { userId: { in: created } } });
    await db.userRole.deleteMany({ where: { userId: { in: created } } });
    await db.user.updateMany({
      where: { id: { in: created } },
      data: { state: "REVOKED" },
    });
  }
  await app?.close();
});
function call(
  path: string,
  cookie = "",
  data?: object,
  method = data ? "POST" : "GET",
  headers: Record<string, string> = {},
) {
  return fetch(url + path, {
    method,
    headers: {
      cookie,
      origin,
      "x-academy": "1",
      "content-type": "application/json",
      ...headers,
    },
    body: data && JSON.stringify(data),
  });
}
async function ok(r: Promise<Response>, status = 204) {
  const res = await r;
  expect(res.status).toBe(status);
  return res;
}
async function mail(email: string, requestType = "VERIFY_EMAIL") {
  const { oobCodes } = await (
    await fetch(emulator + "/emulator/v1/projects/demo-burhan/oobCodes")
  ).json();
  return oobCodes.findLast(
    (o: { email: string; requestType: string }) =>
      o.email === email && o.requestType === requestType,
  )?.oobCode;
}
const credentials = () => ({
  email: randomUUID() + "@example.test",
  password: randomUUID(),
});
const login = (input: ReturnType<typeof credentials>, cookie = "") =>
  call("auth/session", cookie, input);
async function sign(input: ReturnType<typeof credentials>, previous = "") {
  const r = await ok(login(input, previous), 200);
  const cookie = r.headers.get("set-cookie")!;
  expect(
    cookie.includes("HttpOnly") && cookie.includes("SameSite=Strict"),
  ).toBe(true);
  return {
    cookie: cookie.split(";")[0],
    id: (await r.json()).id as string,
    input,
  };
}
async function account(kind = "adult", eligible = true) {
  const input = credentials();
  await ok(call("auth/register", "", { ...input, kind }), 202);
  const code = await mail(input.email);
  await ok(call("auth/verify", "", { code }));
  const a = await sign(input);
  created.push(a.id);
  if (!eligible) return a;
  app.get<Set<string>>("eligible").add(input.email);
  await ok(call("users/me", a.cookie, { alias: "Palm" }, "PATCH"));
  await ok(call("users/me", a.cookie), 401);
  return sign(input);
}
type Actor = Awaited<ReturnType<typeof account>>;
async function grantFixture(a: Actor, code: string) {
  const role = await db.role.findUniqueOrThrow({ where: { code } });
  await db.userRole.create({ data: { roleId: role.id, userId: a.id } });
  await ok(call("users/me", a.cookie), 401);
  return sign(a.input);
}
async function invite(actor: Actor, target: Actor, role = "teacher") {
  return (
    await (
      await ok(
        call("staff/invitations", actor.cookie, {
          recipientId: target.id,
          role,
        }),
        201,
      )
    ).json()
  ).code as string;
}
test("authentication requires verified ownership, synthetic input and CSRF protections", async () => {
  const input = credentials();
  for (const headers of [
    { origin: "https://example.test" },
    { "x-academy": "0" },
  ] as Record<string, string>[])
    await ok(call("auth/session", "", input, "POST", headers), 403);
  await ok(call("auth/session", "", { idToken: "unsigned" }), 400);
  await ok(
    call("users/me", "", undefined, "GET", { authorization: "Bearer invalid" }),
    401,
  );
  await ok(call("auth/register", "", { ...input, kind: "teacher" }), 400);
  await ok(call("auth/register", "", { ...input, kind: "child" }), 400);
  await ok(
    call("auth/register", "", { ...input, kind: "adult", role: "superAdmin" }),
    400,
  );
  await ok(call("auth/register", "", { ...input, kind: "adult" }), 202);
  await ok(login(input), 401);
  const code = await mail(input.email);
  await ok(call("auth/verify", "", { code }));
  await ok(call("auth/verify", "", { code }), 400);
  const a = await sign(input);
  created.push(a.id);
  await ok(call("users/me", a.cookie, { alias: "Palm" }, "PATCH"), 403);
  await ok(call("users/me/portal/student", a.cookie), 403);
});
test("ownership, role escalation, session rotation, logout and expiry", async () => {
  const a = await account(),
    b = await account();
  const response = await ok(call("users/me", a.cookie), 200);
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect((await response.json()).id).toBe(a.id);
  await ok(call("users/" + b.id, a.cookie), 404);
  await ok(
    call("users/me", a.cookie, { alias: "Olive", id: b.id }, "PATCH"),
    400,
  );
  await ok(call("users/me/portal/admin", a.cookie), 403);
  await ok(
    call("staff/invitations", a.cookie, { recipientId: b.id, role: "teacher" }),
    403,
  );
  await ok(
    call("staff/accounts/" + b.id, a.cookie, { state: "SUSPENDED" }, "PATCH"),
    403,
  );
  const second = await sign(a.input, a.cookie);
  await ok(call("users/me", a.cookie), 401);
  await ok(call("auth/session", second.cookie, {}, "DELETE"));
  await ok(call("users/me", second.cookie), 401);
  const fresh = await sign(a.input);
  await db.session.updateMany({
    where: { userId: fresh.id },
    data: { expiresAt: new Date(0) },
  });
  await ok(call("users/me", fresh.cookie), 401);
});
test("recovery is generic, rate limited, single use and revokes access", async () => {
  const a = await account();
  const recover = (email: string) => call("auth/recovery", "", { email });
  const missing = credentials().email;
  expect(await (await ok(recover(missing), 202)).json()).toEqual(
    await (await ok(recover(a.input.email), 202)).json(),
  );
  const code = await mail(a.input.email, "PASSWORD_RESET");
  const password = randomUUID();
  await ok(call("auth/reset", "", { code, password }));
  await ok(call("auth/reset", "", { code, password }), 400);
  await ok(call("users/me", a.cookie), 401);
  await ok(login(a.input), 401);
  await sign({ ...a.input, password });
  for (let i = 0; i < 2; i++) await ok(recover(missing), 202);
  await ok(recover(missing), 429);
});
test("staff offers bind the recipient, privilege, expiry and a single atomic claim", async () => {
  const admin = await grantFixture(await account(), "executiveAdmin"),
    recipient = await account(),
    other = await account();
  const accept = (a: Actor, code: string) =>
    call("staff/invitations/accept", a.cookie, { code });
  await ok(
    call("staff/invitations", admin.cookie, {
      recipientId: recipient.id,
      role: "executiveAdmin",
    }),
    403,
  );
  await ok(
    call("staff/invitations", admin.cookie, {
      recipientId: recipient.id,
      role: "superAdmin",
    }),
    400,
  );
  const old = await invite(admin, recipient);
  await db.invitation.update({
    where: { digest: digest(old) },
    data: { expiresAt: new Date(0) },
  });
  await ok(accept(recipient, old), 409);
  const code = await invite(admin, recipient);
  await ok(accept(other, code), 403);
  const statuses = await Promise.all([
    accept(recipient, code),
    accept(recipient, code),
  ]).then((list) => list.map((r) => r.status).sort());
  expect(statuses[0]).toBe(204);
  expect([401, 409]).toContain(statuses[1]);
  const employee = await sign(recipient.input);
  await ok(accept(employee, code), 409);
  await ok(call("users/me/portal/teacher", employee.cookie), 200);
  await db.session.updateMany({
    where: { userId: admin.id },
    data: { createdAt: new Date(Date.now() - 360000) },
  });
  await ok(
    call("staff/invitations", admin.cookie, {
      recipientId: other.id,
      role: "teacher",
    }),
    401,
  );
});
test("guardian and teacher scope needs a link, valid consent and explicit assignment", async () => {
  const admin = await grantFixture(await account(), "superAdmin");
  const guardian = await account("guardian"),
    other = await account("guardian"),
    teacher = await grantFixture(await account(), "teacher");
  await ok(call("learners", guardian.cookie, { name: "blocked" }), 403);
  const id = (
    await (await ok(call("learners", guardian.cookie, {}), 201)).json()
  ).id;
  const path = "learners/" + id;
  await ok(call(path, guardian.cookie), 403);
  await ok(
    call(path + "/consent", guardian.cookie, { guardianId: guardian.id }),
    403,
  );
  await ok(
    call(path + "/consent", admin.cookie, { guardianId: other.id }),
    403,
  );
  await ok(call(path + "/consent", admin.cookie, { guardianId: guardian.id }));
  await ok(call(path, guardian.cookie), 200);
  await ok(call(path, other.cookie), 403);
  await ok(call(path, teacher.cookie), 403);
  await ok(call(path + "/assign", admin.cookie, { teacherId: teacher.id }));
  await ok(call(path, teacher.cookie), 200);
  await db.consent.updateMany({
    where: { learnerId: id },
    data: { revokedAt: new Date() },
  });
  await ok(call(path, teacher.cookie), 403);
  await ok(call(path, guardian.cookie), 403);
});
test("disable, suspension, reactivation, terminal revocation and audit safety", async () => {
  const a = await account(),
    admin = await grantFixture(await account(), "superAdmin");
  const change = (state: string) =>
    call("staff/accounts/" + a.id, admin.cookie, { state }, "PATCH");
  await ok(change("SUSPENDED"));
  await ok(call("users/me", a.cookie), 401);
  await ok(login(a.input), 403);
  await ok(change("ACTIVE"));
  await sign(a.input);
  await ok(change("REVOKED"));
  await ok(change("ACTIVE"), 409);
  await ok(login(a.input), 403);
  const b = await account();
  const user = await db.user.findUniqueOrThrow({ where: { id: b.id } });
  await ok(
    fetch(
      emulator +
        "/identitytoolkit.googleapis.com/v1/projects/demo-burhan/accounts:update",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer owner",
        },
        body: JSON.stringify({ localId: user.subject, disableUser: true }),
      },
    ),
    200,
  );
  await ok(call("users/me", b.cookie), 401);
  await ok(login(b.input), 401);
  const list = await db.auditEvent.findMany({ where: { targetId: a.id } });
  expect(list.map((e) => e.event)).toContain("account.suspended");
  expect(
    [a.input.password, a.input.email, a.cookie].some((v) =>
      JSON.stringify(list).includes(v),
    ),
  ).toBe(false);
  await expect(bootstrap(db, a.id, false)).rejects.toThrow();
});
test("administrator provisioning is authorized, repeatable and exclusive", async () => {
  // The integration database is a dedicated synthetic test target. Remove only
  // local emulator super-admin grants left by earlier fixture runs.
  await db.userRole.deleteMany({
    where: {
      role: { code: "superAdmin" },
      user: { provider: "firebase-emulator" },
    },
  });
  const first = await account();
  const second = await account();
  await expect(bootstrap(db, first.id, false)).rejects.toThrow();
  await db.user.update({ where: { id: first.id }, data: { state: "ACTIVE" } });
  await expect(bootstrap(db, first.id, true)).resolves.toBeUndefined();
  await expect(bootstrap(db, first.id, true)).resolves.toBeUndefined();
  const role = await db.role.findUniqueOrThrow({
    where: { code: "superAdmin" },
    include: { users: true },
  });
  expect(role.users.map((item) => item.userId)).toEqual([first.id]);
  await expect(bootstrap(db, second.id, true)).rejects.toThrow();
  const events = await db.auditEvent.findMany({
    where: {
      actorId: first.id,
      event: { in: ["bootstrap.assigned", "session.revoked"] },
    },
  });
  expect(events.map((event) => event.event)).toEqual(
    expect.arrayContaining(["bootstrap.assigned", "session.revoked"]),
  );
});
