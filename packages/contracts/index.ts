export type Health = { status: "ok" | "unavailable" };
export const healthPath = "/api/v1/health";

export const staffRoles = [
  "executiveAdmin",
  "academicDirector",
  "scholarReviewer",
  "admissionOfficer",
  "hrOfficer",
  "financeManager",
  "accountant",
  "scheduler",
  "teacher",
  "supportOfficer",
  "safeguardingOfficer",
  "contentEditor",
  "auditor",
] as const;
export const portals = ["student", "parent", "teacher", "admin"] as const;
export type Portal = (typeof portals)[number];
export type AccountChoice = "adult" | "guardian";
export type IdentityView = {
  id: string;
  state: "PENDING" | "ACTIVE";
  alias: string | null;
  permissions: string[];
  roles: string[];
};
export type Signup = { email: string; password: string; kind: AccountChoice };
export type StaffOffer = {
  recipientId: string;
  role: (typeof staffRoles)[number];
};
export type SessionCredentials = Pick<Signup, "email" | "password">;
export type ManagedResource = { id: string };
export const sessionName = "academy_sid";
export const identityRoutes = [
  "auth/register",
  "auth/session",
  "auth/recovery",
  "auth/reset",
  "auth/verify",
  "users/me",
  "users/me/permissions",
  "users/me/portal/:portal",
  "staff/accounts/:id",
  "learners/:id",
  "learners/:id/consent",
  "learners/:id/assign",
  "staff/invitations",
  "staff/invitations/accept",
  "learners",
] as const;
export function safePortal(value: unknown): Portal | undefined {
  return portals.find((p) => "/" + p === value);
}
