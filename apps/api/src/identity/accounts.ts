import {
  Controller,
  UseGuards,
  Inject,
  Body,
  Get,
  Post,
  Patch,
  Delete,
  Req,
  Res,
  HttpCode,
  UnauthorizedException,
  ForbiddenException,
  Param,
  ConflictException,
} from "@nestjs/common";
import {
  ApiTags,
  ApiCookieAuth,
  ApiHeader,
  ApiOkResponse,
} from "@nestjs/swagger";
import type { Request, Response } from "express";
import { randomBytes } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import {
  sessionName,
  portals,
  type IdentityView,
} from "../../../../packages/contracts";
import {
  Access,
  LocalRequests,
  sessionKey,
  roleGraph,
  grants,
  audit,
  type Account,
} from "./access";
import { provider, digest } from "./emulator";
import { Login, Registration, Mail, Reset, Code, Profile } from "./dto";

const cookie = { httpOnly: true, sameSite: "strict", path: "/" } as const; // HTTP loopback only
function view(user: Account): IdentityView {
  if (user.state !== "ACTIVE" && user.state !== "PENDING")
    throw new ForbiddenException();
  return { id: user.id, alias: user.alias, state: user.state, ...grants(user) };
}
const whereSubject = (subject: string) => ({
  provider_subject: { provider, subject },
});

@ApiTags("Local identity")
@ApiCookieAuth()
@ApiHeader({
  name: "X-Academy",
  description: "1 and exact Origin required for writes",
})
@UseGuards(LocalRequests)
@Controller()
export class Accounts {
  constructor(
    @Inject(Access) private access: Access,
    @Inject(LocalRequests) private gate: LocalRequests,
    @Inject("eligible") private eligible: Set<string>,
  ) {}
  @Post("auth/register")
  @HttpCode(202)
  async register(@Body() input: Registration) {
    const { db, idp } = this.access;
    const { kind, email, password } = input;
    this.gate.limit("register:" + digest(email), 4);
    let subject: string | undefined;
    try {
      subject = await idp.password({ email, password }, true);
    } catch (err) {
      if (err instanceof UnauthorizedException) return { accepted: true };
      throw err;
    }
    try {
      await db.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: { provider, subject: subject!, kind },
        });
        await audit(tx, "account.created", user.id);
      });
    } catch (error) {
      try {
        await idp.revoke(subject);
      } catch {
        await audit(db, "registration.cleanup_failed");
      }
      throw error;
    }
    try {
      await idp.send(email, subject, "VERIFY_EMAIL");
    } catch {
      await audit(db, "verification.delivery_failed");
    }
    return { accepted: true };
  }

  @Post("auth/recovery")
  @HttpCode(202)
  async recovery(@Body() { email }: Mail) {
    const { db, idp } = this.access;
    this.gate.limit("recovery:" + digest(email), 3);
    const started = Date.now();
    await audit(db, "recovery.requested");
    try {
      const found = await idp.lookup({ email: [email] });
      if (found && !found.disabled)
        await idp.send(email, found.localId, "PASSWORD_RESET");
    } catch {
      await audit(db, "recovery.delivery_failed");
    }
    await wait(Math.max(0, 350 - (Date.now() - started)));
    return { accepted: true };
  }

  private async action(code: string, password?: string) {
    const { idp, db } = this.access;
    let subject;
    try {
      subject = await idp.consume(code, password);
    } catch (err) {
      await audit(db, password ? "recovery.failed" : "verification.failed");
      throw err;
    }
    await idp.current(subject);
    await db.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: whereSubject(subject),
        data: { verifiedAt: new Date() },
      });
      await audit(tx, "account.verified", user.id);
      if (password) {
        await tx.session.deleteMany({ where: { userId: user.id } });
        await audit(tx, "session.revoked", user.id);
        await audit(tx, "recovery.completed", user.id);
      }
    });
  }
  @Post("auth/verify")
  @HttpCode(204)
  verify(@Body() { code }: Code) {
    return this.action(code);
  }
  @Post("auth/reset")
  @HttpCode(204)
  reset(@Body() { code, password }: Reset) {
    return this.action(code, password);
  }

  @Post("auth/session")
  @HttpCode(200)
  @ApiOkResponse({ description: "IdentityView and host-only session cookie" })
  async login(
    @Body() input: Login,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { db, idp } = this.access;
    this.gate.limit("login:" + digest(input.email), 10);
    const createdAt = new Date();
    try {
      const subject = await idp.password(input);
      await idp.current(subject, createdAt.getTime());
      const user = await db.user.findUnique({
        where: whereSubject(subject),
        include: roleGraph,
      });
      if (!user?.verifiedAt) throw new UnauthorizedException();
      const result = view(user);
      const raw = randomBytes(32).toString("hex");
      const old = sessionKey(req);
      const lifetime = 3600000;
      await db.$transaction([
        ...(old
          ? [
              db.session.deleteMany({ where: { digest: old } }),
              audit(db, "session.rotated", user.id),
            ]
          : []),
        db.session.create({
          data: {
            userId: user.id,
            digest: digest(raw),
            grants: JSON.stringify(grants(user)),
            createdAt,
            expiresAt: new Date(createdAt.getTime() + lifetime),
          },
        }),
        audit(db, "login.success", user.id),
      ]);
      res.cookie(sessionName, raw, { ...cookie, maxAge: lifetime });
      return result;
    } catch (err) {
      await audit(db, "login.failed");
      throw err;
    }
  }
  @Delete("auth/session")
  @HttpCode(204)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const { db } = this.access;
    const key = sessionKey(req);
    if (key)
      await db.$transaction(async (tx) => {
        const session = await tx.session.findUnique({ where: { digest: key } });
        if (session) {
          await tx.session.deleteMany({ where: { digest: key } });
          await audit(tx, "logout", session.userId);
          await audit(tx, "session.revoked", session.userId);
        }
      });
    res.clearCookie(sessionName, cookie);
  }
  @Get("users/me")
  async me(@Req() req: Request) {
    return view(await this.access.require(req));
  }
  @Get("users/me/permissions")
  async permissions(@Req() req: Request) {
    return grants(await this.access.require(req));
  }
  @Get("users/me/portal/:portal")
  async portal(@Req() req: Request, @Param("portal") portal: string) {
    if (!portals.some((name) => name === portal))
      throw new ForbiddenException();
    return view(await this.access.require(req, portal));
  }
  @Patch("users/me")
  @HttpCode(204)
  async profile(@Req() req: Request, @Body() input: Profile) {
    const { db, idp } = this.access;
    const user = await this.access.require(req, undefined, true);
    const userId = user.id;
    if (user.state === "ACTIVE") {
      await db.user.update({
        where: { id: userId, state: "ACTIVE" },
        data: { alias: input.alias },
      });
      return;
    }
    const principal = await idp.current(user.subject);
    if (
      !this.eligible.has(principal.email) ||
      !["adult", "guardian"].includes(user.kind)
    )
      return this.access.denied(userId);
    await db.$transaction(async (tx) => {
      const updated = await tx.user.updateMany({
        where: { id: userId, state: "PENDING" },
        data: { state: "ACTIVE", alias: input.alias },
      });
      if (!updated.count) throw new ConflictException();
      const adult = user.kind === "adult";
      if (adult) await tx.adultStudent.create({ data: { userId } });
      else await tx.guardian.create({ data: { userId } });
      const { id: roleId } = await tx.role.findUniqueOrThrow({
        where: { code: adult ? "adultStudent" : "guardian" },
      });
      await tx.userRole.create({ data: { userId, roleId } });
      await audit(tx, "role.assigned", userId, roleId);
      await tx.session.deleteMany({ where: { userId } });
      await audit(tx, "session.revoked", userId);
    });
  }
}
