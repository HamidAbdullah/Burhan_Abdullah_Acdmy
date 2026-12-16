import { createHash } from "node:crypto";
import {
  BadRequestException,
  UnauthorizedException,
  ServiceUnavailableException,
} from "@nestjs/common";
import { requireDevelopment } from "../../../../packages/validation";
import type { SessionCredentials } from "../../../../packages/contracts";

export const provider = "firebase-emulator";
export function enableIdentity(env: NodeJS.ProcessEnv, origin: string) {
  if (!env.IDENTITY_MODE) return false;
  if (
    env.IDENTITY_MODE !== provider ||
    !["test", "development"].includes(env.NODE_ENV ?? "") ||
    process.env.NODE_ENV === "production" ||
    !/^http:\/\/(?:localhost|127\.0\.0\.1):\d+$/.test(origin)
  )
    throw Error("Local emulator only");
  requireDevelopment(env.DATABASE_URL, env.NODE_ENV);
  return true;
}
export function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
const project = "demo-burhan";
const base = "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/";
type Principal = {
  localId: string;
  email: string;
  emailVerified?: boolean;
  disabled?: boolean;
  validSince?: string;
  passwordUpdatedAt?: number;
};
type Reply = {
  localId?: string;
  idToken?: string;
  oobCode?: string;
  users?: Principal[];
  email?: string;
};
type Action = "PASSWORD_RESET" | "VERIFY_EMAIL";

// Only called on the direct response from the fixed loopback demo provider.
// Unsigned emulator responses must never enter through a public token exchange.
export function checkDemoClaims(
  token: string,
  subject: string,
  now = Date.now() / 1000,
) {
  try {
    const [header, body, signature, ...extra] = token.split(".");
    const read = (part: string) =>
      JSON.parse(Buffer.from(part, "base64url").toString());
    const claims = read(body);
    if (
      !extra.length &&
      signature === "" &&
      read(header).alg === "none" &&
      subject &&
      claims.sub === subject &&
      claims.aud === project &&
      claims.iss === "https://securetoken.google.com/" + project &&
      Number.isFinite(claims.exp) &&
      claims.exp > now &&
      Number.isFinite(claims.auth_time) &&
      Math.abs(now - claims.auth_time) < 60
    )
      return;
  } catch {
    /* reject malformed replies */
  }
  throw new UnauthorizedException();
}
export class Emulator {
  async ready() {
    await this.call("lookup", { localId: ["synthetic-readiness-probe"] }, true);
  }
  async revoke(subject: string) {
    await this.call("delete", { localId: subject }, true);
  }
  private actions = new Map<
    string,
    { expires: number; action: Action; subject: string }
  >();
  private async call(
    method: string,
    body: object,
    admin = false,
  ): Promise<Reply> {
    const res = await fetch(
      base +
        (admin ? "projects/" + project + "/" : "") +
        "accounts:" +
        method +
        "?key=" +
        project,
      {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(4000),
        headers: {
          "Content-Type": "application/json",
          ...(admin ? { Authorization: "Bearer owner" } : {}),
        },
        body: JSON.stringify(body),
      },
    ).catch(() => {
      throw new ServiceUnavailableException();
    });
    if (res.status >= 500) throw new ServiceUnavailableException();
    if (!res.ok) throw new UnauthorizedException();
    return res.json();
  }
  async lookup(key: { localId: string[] } | { email: string[] }) {
    return (await this.call("lookup", key, true)).users?.[0];
  }
  async current(subject: string, issued = Date.now()) {
    const user = await this.lookup({ localId: [subject] });
    if (
      !user ||
      user.localId !== subject ||
      user.disabled ||
      !user.emailVerified ||
      Number(user.validSince ?? 0) * 1000 > issued ||
      Number(user.passwordUpdatedAt ?? 0) > issued
    )
      throw new UnauthorizedException();
    return user;
  }
  async password(input: SessionCredentials, create = false) {
    const result = await this.call(create ? "signUp" : "signInWithPassword", {
      ...input,
      returnSecureToken: true,
    });
    if (!result.idToken || !result.localId) throw new UnauthorizedException();
    checkDemoClaims(result.idToken, result.localId);
    return result.localId;
  }
  async send(email: string, subject: string, action: Action) {
    const { oobCode } = await this.call(
      "sendOobCode",
      { email, requestType: action, returnOobLink: true },
      true,
    );
    if (!oobCode) throw new ServiceUnavailableException();
    for (const [key, item] of this.actions)
      if (
        item.expires <= Date.now() ||
        (item.subject === subject && item.action === action)
      )
        this.actions.delete(key);
    this.actions.set(digest(oobCode), {
      subject,
      action,
      expires: Date.now() + 600000,
    });
  }
  async consume(oobCode: string, newPassword?: string) {
    const key = digest(oobCode),
      item = this.actions.get(key);
    if (
      !item ||
      item.expires <= Date.now() ||
      item.action !== (newPassword ? "PASSWORD_RESET" : "VERIFY_EMAIL")
    )
      throw new BadRequestException();
    this.actions.delete(key);
    const user = await this.lookup({ localId: [item.subject] });
    if (!user || user.disabled) throw new UnauthorizedException();
    const reply = await this.call(newPassword ? "resetPassword" : "update", {
      oobCode,
      newPassword,
    });
    if (reply.email !== user.email) throw new UnauthorizedException();
    return item.subject;
  }
}
