import { environment, requireDevelopment } from "../../packages/validation";
test("rejects incomplete configuration", () =>
  expect(environment.safeParse({}).success).toBe(false));
test.each(["remote", "localhost:5432/other?schema=x"])(
  "rejects unsafe seed target %s",
  (host) =>
    expect(() =>
      requireDevelopment(
        "postgres://burhan_dev@" + host + "/burhan_foundation",
      ),
    ).toThrow(),
);
