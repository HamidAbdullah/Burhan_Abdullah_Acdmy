import { migrate } from "../../prisma/migrate";
const native =
  "postgresql://burhan_dev:fixture@127.0.0.1:5432/burhan_foundation";
test.each([
  native,
  native.replace("5432", "55432"),
  native.replace("127.0.0.1", "localhost"),
])("deploys only to an approved loopback target %s", (url) => {
  const run = jest.fn();
  migrate(
    { DATABASE_URL: url, NODE_ENV: "development", PGHOST: "discard.invalid" },
    run,
  );
  expect(run).toHaveBeenCalledTimes(1);
  expect(run).toHaveBeenCalledWith(
    process.execPath,
    ["node_modules/prisma/build/index.js", "migrate", "deploy"],
    expect.objectContaining({
      env: expect.objectContaining({
        DATABASE_URL: url.replace("localhost", "127.0.0.1"),
      }),
    }),
  );
  expect(run.mock.calls[0][2].env.PGHOST).toBeUndefined();
});
test.each([
  undefined,
  "",
  "invalid",
  native.replace("postgresql", "http"),
  native.replace("127.0.0.1", "remote.invalid"),
  native.replace("burhan_dev", "postgres"),
  native.replace("foundation", "other"),
  native.replace("5432", "6432"),
  native.replace(":fixture", ""),
  native + "?host=remote.invalid",
  native + "#extra",
  native.replace("/burhan_foundation", "/other/../burhan_foundation"),
])("rejects target %s before launching Prisma", (url) => {
  const run = jest.fn();
  expect(() => migrate({ DATABASE_URL: url, NODE_ENV: "test" }, run)).toThrow(
    "Dedicated local",
  );
  expect(run).not.toHaveBeenCalled();
});
test.each(["production", "PRODUCTION", "staging", ""])(
  "blocks mode %s",
  (mode) => {
    const run = jest.fn();
    expect(() =>
      migrate({ DATABASE_URL: native, NODE_ENV: mode }, run),
    ).toThrow("Dedicated local");
    expect(run).not.toHaveBeenCalled();
  },
);
