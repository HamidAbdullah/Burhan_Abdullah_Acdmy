import {
  Injectable,
  Inject,
  UnauthorizedException,
  ForbiddenException,
  HttpException,
  type CanActivate,
  type ExecutionContext,
} from "@nestjs/common";
import type { Request } from "express";
import type { Prisma } from "@prisma/client";
import { Database } from "../database";
import { digest, Emulator, provider } from "./emulator";
import { sessionName } from "../../../../packages/contracts";

export const roleGraph = {
  roles: {
    include: {
      role: { include: { permissions: { include: { permission: true } } } },
    },
  },
} as const;
export type Account = Prisma.UserGetPayload<{ include: typeof roleGraph }>;
export function grants(user: Account) {
  const roles = user.roles.map((r) => r.role.code).sort();
  const permissions = [
    ...new Set(
      user.roles.flatMap((r) =>
        r.role.permissions.map((p) => p.permission.code),
      ),
    ),
  ].sort();
  return { roles, permissions };
}
export function audit(
  db: Prisma.TransactionClient,
  event: string,
  actorId?: string,
  targetId?: string,
) {
  return db.auditEvent.create({ data: { event, actorId, targetId } });
}
export function canGrant(user: Account, role: string) {
  const g = grants(user);
  return (
    user.state === "ACTIVE" &&
    g.permissions.includes("invite") &&
    (g.roles.includes("superAdmin") ||
      (g.roles.includes("executiveAdmin") && role === "teacher"))
  );
}
export function sessionKey(req: Request) {
  const matches = (req.headers.cookie ?? "")
    .split(";")
    .map((v) => v.trim())
    .filter((v) => v.startsWith(sessionName + "="));
  const raw = matches[0]?.slice(sessionName.length + 1);
  return matches.length === 1 && /^[a-f0-9]{64}$/.test(raw)
    ? digest(raw)
    : undefined;
}
@Injectable()
export class LocalRequests implements CanActivate {
  private buckets = new Map<string, { until: number; count: number }>();
  constructor(@Inject("origin") private origin: string) {}
  private acceptedOrigin(value: string | undefined) {
    if (value === this.origin) return true;
    try {
      const configured = new URL(this.origin);
      const candidate = value ? new URL(value) : undefined;
      return Boolean(
        candidate &&
        configured.protocol === candidate.protocol &&
        configured.port === candidate.port &&
        ["localhost", "127.0.0.1"].includes(configured.hostname) &&
        ["localhost", "127.0.0.1"].includes(candidate.hostname),
      );
    } catch {
      return false;
    }
  }
  limit(key: string, max: number) {
    const now = Date.now();
    for (const [id, item] of this.buckets)
      if (item.until <= now) this.buckets.delete(id);
    const item = this.buckets.get(key) ?? { until: now + 60000, count: 0 };
    if (++item.count > max || this.buckets.size >= 5000)
      throw new HttpException("Retry later", 429);
    this.buckets.set(key, item);
  }
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<Request>();
    if (
      !/^127\.0\.0\.1:\d+$/.test(req.headers.host ?? "") ||
      req.headers.authorization
    )
      throw new UnauthorizedException();
    if (req.method !== "GET") {
      if (
        !this.acceptedOrigin(req.headers.origin) ||
        req.headers["x-academy"] !== "1" ||
        !req.is("application/json")
      )
        throw new ForbiddenException();
      this.limit("ip:" + req.ip, process.env.NODE_ENV === "test" ? 1000 : 120);
    }
    return true;
  }
}
@Injectable()
export class Access {
  constructor(
    @Inject(Database) readonly db: Database,
    @Inject(Emulator) readonly idp: Emulator,
  ) {}
  async denied(actorId: string): Promise<never> {
    await audit(this.db, "access.denied", actorId);
    throw new ForbiddenException();
  }
  async require(req: Request, permission?: string, recent = false) {
    const key = sessionKey(req);
    if (!key) throw new UnauthorizedException();
    const session = await this.db.session.findUnique({
      where: { digest: key },
      include: { user: { include: roleGraph } },
    });
    if (!session) throw new UnauthorizedException();
    const { user, createdAt } = session;
    const rights = grants(user);
    try {
      if (
        session.expiresAt.getTime() <= Date.now() ||
        user.provider !== provider ||
        !user.verifiedAt ||
        !["ACTIVE", "PENDING"].includes(user.state) ||
        session.grants !== JSON.stringify(rights)
      )
        throw new UnauthorizedException();
      await this.idp.current(user.subject, createdAt.getTime());
    } catch (err) {
      if (err instanceof UnauthorizedException)
        await this.db.$transaction([
          this.db.session.deleteMany({ where: { digest: key } }),
          audit(this.db, "session.revoked", user.id),
        ]);
      throw err;
    }
    if (recent && Date.now() - createdAt.getTime() > 300000)
      throw new UnauthorizedException();
    if (
      permission &&
      (user.state !== "ACTIVE" || !rights.permissions.includes(permission))
    )
      return this.denied(user.id);
    return user;
  }
}
