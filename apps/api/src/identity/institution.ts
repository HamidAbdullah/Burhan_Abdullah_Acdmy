import {
  Controller,
  UseGuards,
  Inject,
  Body,
  Get,
  Post,
  Patch,
  Req,
  HttpCode,
  ForbiddenException,
  Param,
  ParseUUIDPipe,
  ConflictException,
} from "@nestjs/common";
import { ApiTags, ApiCookieAuth, ApiHeader } from "@nestjs/swagger";
import type { Request } from "express";
import { randomBytes } from "node:crypto";
import { staffRoles } from "../../../../packages/contracts";
import {
  Access,
  LocalRequests,
  roleGraph,
  grants,
  audit,
  canGrant,
} from "./access";
import { digest, provider } from "./emulator";
import { Code, Offer, Status, Relation, Assignment } from "./dto";

@ApiTags("Institution")
@ApiCookieAuth()
@ApiHeader({
  name: "X-Academy",
  description: "1 and exact Origin required for writes",
})
@UseGuards(LocalRequests)
@Controller()
export class Institution {
  constructor(@Inject(Access) private access: Access) {}
  @Post("staff/invitations")
  async invite(@Req() req: Request, @Body() input: Offer) {
    const issuer = await this.access.require(req, "invite", true);
    const { db } = this.access;
    const { recipientId, role } = input;
    if (!canGrant(issuer, role) || issuer.id === recipientId)
      return this.access.denied(issuer.id);
    const recipient = await db.user.findFirst({
      where: {
        id: recipientId,
        provider,
        verifiedAt: { not: null },
        state: { in: ["PENDING", "ACTIVE"] },
      },
    });
    if (!recipient) return this.access.denied(issuer.id);
    const { id: roleId } = await db.role.findUniqueOrThrow({
      where: { code: role },
    });
    const code = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 900000);
    await db.$transaction([
      db.invitation.create({
        data: {
          digest: digest(code),
          issuerId: issuer.id,
          recipientId,
          roleId,
          expiresAt,
        },
      }),
      audit(db, "invitation.created", issuer.id, recipientId),
    ]);
    return { code, expiresAt };
  }
  @Post("staff/invitations/accept")
  @HttpCode(204)
  async accept(@Req() req: Request, @Body() input: Code) {
    const { db, idp } = this.access;
    const { id: userId } = await this.access.require(req, undefined, true);
    const offer = await db.invitation.findUnique({
      where: { digest: digest(input.code) },
      include: { role: true, issuer: { include: roleGraph } },
    });
    if (
      !offer ||
      offer.recipientId !== userId ||
      !staffRoles.some((r) => r === offer.role.code) ||
      !canGrant(offer.issuer, offer.role.code)
    )
      return this.access.denied(userId);
    await idp.current(offer.issuer.subject);
    await db.$transaction(async (tx) => {
      const used = await tx.invitation.updateMany({
        where: {
          id: offer.id,
          acceptedAt: null,
          expiresAt: { gt: new Date() },
          issuer: { state: "ACTIVE" },
        },
        data: { acceptedAt: new Date() },
      });
      if (!used.count) throw new ConflictException();
      const target = await tx.user.updateMany({
        where: { id: userId, state: { in: ["PENDING", "ACTIVE"] } },
        data: { state: "ACTIVE" },
      });
      if (!target.count) throw new ForbiddenException();
      const key = { roleId: offer.roleId, userId };
      await tx.userRole.upsert({
        where: { userId_roleId: key },
        create: key,
        update: {},
      });
      await audit(tx, "invitation.accepted", userId, offer.id);
      await audit(tx, "role.assigned", userId, offer.roleId);
      await tx.session.deleteMany({ where: { userId } });
      await audit(tx, "session.revoked", userId);
    });
  }
  @Patch("staff/accounts/:id")
  @HttpCode(204)
  async status(
    @Req() req: Request,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() { state }: Status,
  ) {
    const actor = await this.access.require(req, "status", true);
    const { db } = this.access;
    const target = await db.user.findUnique({
      where: { id },
      include: roleGraph,
    });
    if (
      !target ||
      id === actor.id ||
      grants(target).roles.includes("superAdmin") ||
      !target.roles.length
    )
      return this.access.denied(actor.id);
    await db.$transaction(async (tx) => {
      const result = await tx.user.updateMany({
        where: {
          id,
          state: {
            in: state === "ACTIVE" ? ["SUSPENDED"] : ["ACTIVE", "SUSPENDED"],
          },
        },
        data: { state },
      });
      if (!result.count) throw new ConflictException();
      await tx.session.deleteMany({ where: { userId: id } });
      await tx.invitation.updateMany({
        where: {
          OR: [{ recipientId: id }, { issuerId: id }],
          acceptedAt: null,
        },
        data: { expiresAt: new Date() },
      });
      await audit(tx, "account." + state.toLowerCase(), actor.id, id);
      await audit(tx, "session.revoked", actor.id, id);
    });
  }
  @Post("learners")
  async create(@Req() req: Request) {
    const actor = await this.access.require(req, "linked", true);
    if (Object.keys(req.body ?? {}).length) throw new ForbiddenException();
    return this.access.db.$transaction(async (tx) => {
      const learner = await tx.managedLearner.create({
        data: { links: { create: { guardianId: actor.id } } },
        select: { id: true },
      });
      await audit(tx, "learner.synthetic", actor.id, learner.id);
      return learner;
    });
  }
  @Post("learners/:id/consent")
  @HttpCode(204)
  async consent(
    @Req() req: Request,
    @Param("id", ParseUUIDPipe) learnerId: string,
    @Body() { guardianId }: Relation,
  ) {
    const actor = await this.access.require(req, "consent", true);
    const { db } = this.access;
    const key = { learnerId, guardianId };
    const link = await db.familyLink.findUnique({
      where: { guardianId_learnerId: key },
      include: { consent: true },
    });
    if (!link || link.consent) return this.access.denied(actor.id);
    await db.$transaction([
      db.consent.create({ data: { ...key, policy: "synthetic-only" } }),
      audit(db, "consent.synthetic", actor.id, learnerId),
    ]);
  }
  @Post("learners/:id/assign")
  @HttpCode(204)
  async assign(
    @Req() req: Request,
    @Param("id", ParseUUIDPipe) learnerId: string,
    @Body() { teacherId }: Assignment,
  ) {
    const actor = await this.access.require(req, "assign", true);
    const { db } = this.access;
    const teacher = await db.user.findFirst({
      where: {
        id: teacherId,
        state: "ACTIVE",
        roles: { some: { role: { code: "teacher" } } },
      },
    });
    if (
      !teacher ||
      !(await db.consent.findFirst({ where: { learnerId, revokedAt: null } }))
    )
      return this.access.denied(actor.id);
    const key = { teacherId, learnerId };
    await db.$transaction([
      db.assignment.upsert({
        where: { teacherId_learnerId: key },
        create: key,
        update: {},
      }),
      audit(db, "teacher.assigned", actor.id, learnerId),
    ]);
  }
  @Get("learners/:id")
  async learner(@Req() req: Request, @Param("id", ParseUUIDPipe) id: string) {
    const actor = await this.access.require(req);
    const { permissions } = grants(actor);
    const consent = { is: { revokedAt: null, policy: "synthetic-only" } };
    const result =
      actor.state === "ACTIVE" &&
      (await this.access.db.managedLearner.findFirst({
        where: {
          id,
          OR: [
            ...(permissions.includes("linked")
              ? [{ links: { some: { guardianId: actor.id, consent } } }]
              : []),
            ...(permissions.includes("assigned")
              ? [
                  {
                    links: { some: { consent } },
                    assignments: { some: { teacherId: actor.id } },
                  },
                ]
              : []),
          ],
        },
        select: { id: true },
      }));
    if (!result) return this.access.denied(actor.id);
    return result;
  }
}
