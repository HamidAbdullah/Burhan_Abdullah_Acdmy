import { notFound } from "next/navigation";
import { availability, catalogue } from "@/content/catalogue";
import { Intro, CourseCard } from "@/components/sections";
import { Accordion, Badge, Action, Alert } from "@/components/ui/kit";
import { metadataFor } from "@/lib/seo";
import { getLocale } from "@/lib/locale";
import { questions } from "@/content/site";
type Props = { params: Promise<{ slug: string }> };
async function load({ params }: Props) {
  const { slug } = await params;
  const course = (await catalogue.list()).find((c) => c.slug === slug);
  if (!course) notFound();
  return course;
}
export async function generateMetadata(p: Props) {
  const c = await load(p);
  return metadataFor("/courses/" + c.slug, c.title, c.description);
}
export default async function CoursePage(p: Props) {
  const c = await load(p),
    locale = await getLocale();
  return (
    <div lang="en" dir="ltr">
      <Intro
        locale={locale}
        title={c.title}
        description={c.description}
        back="courses"
      />
      <div className="wrap section-space flow">
        <Alert>
          Proposed curriculum pending scholar review. Teaching arrangements are
          subject to confirmation.
        </Alert>
        <div className="split">
          <div className="flow">
            <Badge>{availability(c)}</Badge>
            <h2>Learning goal</h2>
            <p>{c.objective}</p>
            <h2>Proposed syllabus</h2>
            <ol className="ps-6 list-decimal">
              {c.syllabus.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
            <h2>How you’ll practise</h2>
            <p>{c.method}</p>
          </div>
          <aside className="card">
            <dl>
              {Object.entries({
                Level: c.level,
                Learners: c.ages.join(", "),
                Prerequisites: c.prerequisite,
                "Online format": c.formats.join(" or ") || "To be confirmed",
                Languages: c.languages.join(", ") || "To be confirmed",
                Duration: c.duration,
                Fees: "Confirmed before enrollment",
              }).map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            {c.status === "launch" ? (
              <>
                <Action href={"/book-trial?course=" + c.slug}>
                  Book a Free Trial
                </Action>
                <p className="mt-3">Preview only. Reservations are not open.</p>
              </>
            ) : (
              <Action href="/courses">Explore launch courses</Action>
            )}
          </aside>
        </div>
        <h2>Course questions</h2>
        <Accordion
          items={[
            [`What do I need before starting ${c.title}?`, c.prerequisite],
            ...questions.slice(0, 3),
          ]}
        />
        <h2>Related courses</h2>
        <div className="cards three">
          {(await catalogue.list())
            .filter((x) => x.slug !== c.slug && x.status !== "planned")
            .slice(0, 3)
            .map((x) => (
              <CourseCard key={x.slug} course={x} />
            ))}
        </div>
      </div>
    </div>
  );
}
