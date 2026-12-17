import Link from "next/link";
import { ArrowRight, BookOpen, Users, ShieldCheck } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { words } from "@/content/site";
import { metadataFor, base } from "@/lib/seo";
import { Illustration } from "@/components/illustration";
import {
  CourseCard,
  Teaching,
  Final,
  FAQ,
  Packages,
  Journey,
} from "@/components/sections";
import { Action } from "@/components/ui/kit";
import { catalogue } from "@/content/catalogue";
export async function generateMetadata() {
  const t = words[await getLocale()];
  return metadataFor("/", t.headline + " " + t.rest, t.intro);
}
export default async function Home() {
  const locale = await getLocale(),
    t = words[locale],
    courses = await catalogue.list();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "EducationalOrganization",
            name: "Burhan Abdullah",
            alternateName: "Burhan Academy",
            url: base,
          }).replace(/</g, "\\u003c"),
        }}
      />
      <section className="hero">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">{t.tag}</p>
            <h1>
              {t.headline} <span>{t.rest}</span>
            </h1>
            <p className="lead">{t.intro}</p>
            <div className="actions">
              <Action href="/book-trial">{t.trial}</Action>
              <Action secondary href="/courses">
                {t.explore}
              </Action>
            </div>
            <p className="mt-3 text-sm">{t.preview}</p>
          </div>
          <Illustration />
        </div>
      </section>
      <section className="wrap section-space">
        <div className="section-head">
          <div>
            <p className="eyebrow">{t.programs}</p>
            <h2>{t.choose}</h2>
          </div>
          <Link href="/courses">
            {t.all} <ArrowRight size={17} />
          </Link>
        </div>
        <div className="cards">
          {courses
            .filter((c) => c.status !== "planned")
            .map((c) => (
              <CourseCard key={c.slug} course={c} />
            ))}
        </div>
      </section>
      <div lang="en" dir="ltr">
        <section className="tint">
          <div className="wrap section-space">
            <p className="eyebrow">Why Burhan Academy</p>
            <h2>One academy, a personal path</h2>
            <div className="cards three">
              {[
                [
                  BookOpen,
                  "Academic guidance",
                  "The academy sets the curriculum, assigns teachers and plans academic oversight across programs.",
                ],
                [
                  Users,
                  "Families in the loop",
                  "A starting assessment will guide lesson pace. Parents will be invited to discuss goals and progress.",
                ],
                [
                  ShieldCheck,
                  "Care for young learners",
                  "Guardian involvement and safeguarding procedures are priorities before child enrollment opens.",
                ],
              ].map(
                ([Icon, title, copy]) =>
                  typeof Icon !== "string" && (
                    <article className="feature" key={String(title)}>
                      <Icon />
                      <h3>{String(title)}</h3>
                      <p>{String(copy)}</p>
                    </article>
                  ),
              )}
            </div>
          </div>
        </section>
        <section className="wrap section-space">
          <h2>How learning will work</h2>
          <Journey />
          <Teaching />
        </section>
        <section className="tint">
          <div className="wrap section-space">
            <div className="section-head">
              <h2>Learning packages</h2>
              <Link href="/pricing">
                Compare plans <ArrowRight size={17} />
              </Link>
            </div>
            <Packages />
          </div>
        </section>
        <section className="wrap section-space">
          <FAQ />
        </section>
        <Final />
      </div>
    </>
  );
}
