import { notFound } from "next/navigation";
import { departments, has } from "@/content/site";
import { catalogue } from "@/content/catalogue";
import { Intro, CourseCard } from "@/components/sections";
import { Action, Alert } from "@/components/ui/kit";
import { metadataFor } from "@/lib/seo";
import { getLocale } from "@/lib/locale";
type Props = { params: Promise<{ slug: string }> };
async function load({ params }: Props) {
  const { slug } = await params;
  if (!has(departments, slug)) notFound();
  return {
    slug,
    title: departments[slug][0] + " Academy",
    description: departments[slug][1],
  };
}
export async function generateMetadata(p: Props) {
  const d = await load(p);
  return metadataFor("/academies/" + d.slug, d.title, d.description);
}
export default async function Department(p: Props) {
  const d = await load(p),
    locale = await getLocale();
  return (
    <div lang="en" dir="ltr">
      <Intro {...d} locale={locale} back="academies" />
      <div className="wrap section-space flow">
        {d.slug === "quran" ? (
          <>
            <h2>Quran learning pathway</h2>
            <div className="cards">
              {(await catalogue.list())
                .filter((c) => c.status !== "planned")
                .map((c) => (
                  <CourseCard key={c.slug} course={c} />
                ))}
            </div>
          </>
        ) : (
          <Alert>
            Coming soon. This department is planned and enrollment is closed.
          </Alert>
        )}
        <Action href="/courses">Explore courses</Action>
      </div>
    </div>
  );
}
