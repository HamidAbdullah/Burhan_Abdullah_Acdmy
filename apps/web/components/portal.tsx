import { redirect } from "next/navigation";
import Link from "next/link";
import { identityText } from "@/content/identity";
import { identityApi } from "@/lib/session";
import type { Locale } from "@/content/site";
import {
  portals,
  type Portal,
  type IdentityView,
} from "../../../packages/contracts";

export async function PortalShell({
  portal,
  locale,
}: {
  portal: Portal;
  locale: Locale;
}) {
  const res = await identityApi("users/me/portal/" + portal);
  if (res.status === 401) redirect("/login?next=/" + portal);
  if (res.status === 403) redirect("/unauthorized");
  if (!res.ok) redirect("/unavailable");
  const user: IdentityView = await res.json();
  const t = identityText[locale];
  return (
    <section className="wrap section-space">
      <div className="card flow identity">
        <h1>{t[portal]}</h1>
        <p>{t.secure}</p>
        <p>
          {t.account} · <bdi>{user.alias}</bdi>
        </p>
        <div className="flex flex-wrap gap-5 underline">
          {portals
            .filter((p) => p !== portal && user.permissions.includes(p))
            .map((p) => (
              <Link key={p} href={"/" + p}>
                {t[p]}
              </Link>
            ))}
          <Link href="/profile">{t.profile}</Link>
          <Link href="/invitation">{t.invitation}</Link>
          <Link href="/logout">{t.logout}</Link>
        </div>
      </div>
    </section>
  );
}
