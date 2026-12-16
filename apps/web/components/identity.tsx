"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";
import { type Screen, identityText, actions } from "@/content/identity";
import type { Locale } from "@/content/site";
import {
  portals,
  safePortal,
  type IdentityView,
} from "../../../packages/contracts";
import { Button } from "./ui/button";

export function Identity({
  screen,
  locale,
}: {
  screen: Screen;
  locale: Locale;
}) {
  const t = identityText[locale];
  const loginOptions = [
    ["student", t.studentLogin, "/login?next=/student"],
    ["guardian", t.guardianLogin, "/login?next=/parent"],
    ["staff", t.staffLogin, "/login?next=/teacher"],
  ] as const;
  const [state, set] = useState<
    "idle" | "loading" | "success" | "failed" | "limited"
  >("idle");
  const busy = state === "loading";
  const links: Screen[] =
    screen === "login"
      ? ["register", "forgot-password", "verify-email", "invitation"]
      : screen === "profile"
        ? ["invitation", "logout", "login"]
        : screen === "unauthorized"
          ? ["login", "logout"]
          : ["login"];
  const follow =
    screen === "register"
      ? "verify-email"
      : screen === "forgot-password"
        ? "reset-password"
        : "login";
  const info =
    screen === "unavailable"
      ? t.blocked
      : screen === "unauthorized"
        ? t.denied
        : screen === "logout"
          ? t.confirm
          : screen === "profile"
            ? t.eligible
            : screen === "invitation"
              ? t.staff
              : null;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || screen === "unavailable" || screen === "unauthorized") return;
    set("loading");
    const body = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await fetch("/identity/" + screen, {
        method: actions[screen][0],
        headers: { "Content-Type": "application/json", "X-Academy": "1" },
        body: JSON.stringify(body),
        cache: "no-store",
      });
      if (r.status === 429) return set("limited");
      if (r.status === 403 && screen === "login")
        return location.replace("/unavailable");
      if (!r.ok) return set("failed");
      if (screen === "login") {
        const account: IdentityView = await r.json();
        const next = safePortal(
          new URLSearchParams(location.search).get("next"),
        );
        const portal =
          next ??
          [...portals].reverse().find((p) => account.permissions.includes(p));
        return location.replace(
          account.state === "PENDING"
            ? "/profile"
            : portal
              ? "/" + portal
              : "/unauthorized",
        );
      }
      set("success");
    } catch {
      set("failed");
    }
  }
  return (
    <section className="tint">
      <div className="wrap section-space">
        <div className="identity card flow">
          <div className="flex items-center gap-2 eyebrow">
            <ShieldCheck aria-hidden size={20} />
            {t.account}
          </div>
          <h1>{t[screen]}</h1>
          <p>{t.intro}</p>
          {screen === "login" && (
            <div className="grid gap-3" aria-label={t.account}>
              {loginOptions.map(([, label, href]) => (
                <Link key={href} className="card" href={href}>
                  <b>{label}</b>
                </Link>
              ))}
              <p className="text-sm">{t.staffLoginHelp}</p>
            </div>
          )}
          {state === "success" ? (
            <>
              <p role="status">
                {screen === "logout"
                  ? t.signedOut
                  : follow === "login"
                    ? t.success
                    : t.sent}
              </p>
              <Link className="action" href={"/" + follow}>
                {t[follow]}
              </Link>
            </>
          ) : (
            <>
              {info && <p className="alert">{info}</p>}
              {screen !== "unavailable" && screen !== "unauthorized" && (
                <form
                  method="post"
                  autoComplete="off"
                  onSubmit={submit}
                  className="grid gap-5"
                  aria-busy={busy}
                >
                  {screen === "register" && (
                    <label>
                      {t.kind}
                      <select required name="kind" defaultValue="">
                        <option value="" disabled>
                          —
                        </option>
                        <option value="adult">{t.adult}</option>
                        <option value="guardian">{t.guardian}</option>
                      </select>
                    </label>
                  )}
                  {["register", "login", "forgot-password"].includes(
                    screen,
                  ) && (
                    <label>
                      {t.email}
                      <input
                        type="email"
                        dir="ltr"
                        name="email"
                        pattern="[a-z0-9\-]{1,60}@example\.test"
                        required
                        maxLength={73}
                        autoComplete="username"
                      />
                    </label>
                  )}
                  {["verify-email", "reset-password", "invitation"].includes(
                    screen,
                  ) && (
                    <label>
                      {screen === "invitation" ? t.offer : t.code}
                      <input
                        name="code"
                        dir="ltr"
                        autoComplete="one-time-code"
                        required
                        maxLength={512}
                        type="password"
                      />
                    </label>
                  )}
                  {["register", "login", "reset-password"].includes(screen) && (
                    <label>
                      {t.password}
                      <input
                        name="password"
                        type="password"
                        dir="ltr"
                        minLength={12}
                        maxLength={128}
                        required
                        autoComplete={
                          screen === "login"
                            ? "current-password"
                            : "new-password"
                        }
                      />
                    </label>
                  )}
                  {screen === "profile" && (
                    <label>
                      {t.alias}
                      <select name="alias" required defaultValue="">
                        <option value="" disabled>
                          —
                        </option>
                        {["Cedar", "Olive", "Palm"].map((alias) => (
                          <option key={alias} lang="en" dir="ltr">
                            {alias}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {(state === "failed" || state === "limited") && (
                    <p role="alert">{t[state]}</p>
                  )}
                  <Button
                    disabled={busy}
                    type="submit"
                    className="justify-center"
                  >
                    {busy
                      ? t.loading
                      : screen === "logout" || screen === "login"
                        ? t[screen]
                        : t.next}
                  </Button>
                </form>
              )}
              <div className="flex flex-wrap gap-x-5 gap-y-3 underline">
                {links.map((k) => (
                  <Link key={k} href={"/" + k}>
                    {t[k]}
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
