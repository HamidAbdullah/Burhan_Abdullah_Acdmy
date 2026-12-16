import {
  checkDemoClaims,
  enableIdentity,
} from "../../apps/api/src/identity/emulator";
import { safePortal } from "../../packages/contracts";
import { matrix } from "../../prisma/roles";
const claims = {
  iss: "https://securetoken.google.com/demo-burhan",
  aud: "demo-burhan",
  exp: 1001,
  auth_time: 999,
  sub: "synthetic",
};
function encode(part: object) {
  return Buffer.from(JSON.stringify(part)).toString("base64url");
}
function token(changes: object) {
  return (
    encode({ alg: "none" }) + "." + encode({ ...claims, ...changes }) + "."
  );
}
test("only current direct demo replies match", () => {
  checkDemoClaims(token({}), claims.sub, 1000);
  for (const bad of [
    "invalid",
    token({}) + "extra",
    token({ aud: "other" }),
    token({ iss: "other" }),
    token({ exp: 1000 }),
    token({ sub: "other" }),
    token({ auth_time: 1 }),
  ])
    expect(() => checkDemoClaims(bad, claims.sub, 1000)).toThrow();
});
test("emulator requires explicit local config", () => {
  const env = { IDENTITY_MODE: "firebase-emulator", NODE_ENV: "production" };
  expect(() => enableIdentity(env, "http://localhost:3000")).toThrow();
  expect(() =>
    enableIdentity({ ...env, NODE_ENV: "test" }, "https://example.org"),
  ).toThrow();
  expect(() =>
    enableIdentity({ ...env, NODE_ENV: "test" }, "http://localhost:3000"),
  ).toThrow();
  expect(enableIdentity({}, "http://localhost:3000")).toBe(false);
});
test("portal destinations are exact", () => {
  expect(safePortal("/parent")).toBe("parent");
  for (const value of [
    "//external.test",
    "/teacher?redirect=x",
    "/%2fexample.test",
    "https://example.test",
    ["/admin"],
    "/../admin",
  ])
    expect(safePortal(value)).toBeUndefined();
});
test("only current scope is granted", () => {
  expect(Object.keys(matrix)).toHaveLength(17);
  expect(Object.keys(matrix).filter((role) => matrix[role].length)).toEqual(
    expect.arrayContaining([
      "superAdmin",
      "executiveAdmin",
      "teacher",
      "guardian",
      "adultStudent",
    ]),
  );
  expect(Object.values(matrix).filter((v) => v.length)).toHaveLength(5);
});
