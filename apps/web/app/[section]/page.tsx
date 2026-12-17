import { notFound } from "next/navigation";
import Link from "next/link";
import {
  pages,
  questions,
  departments,
  has,
  legal,
  words,
  type Section,
} from "@/content/site";
import { catalogue } from "@/content/catalogue";
import { getLocale } from "@/lib/locale";
import { metadataFor } from "@/lib/seo";
import { Action, Alert, Badge, Empty, Accordion } from "@/components/ui/kit";
import {
  Teaching,
  Directory,
  Packages,
  Intro,
  Journey,
  Final,
} from "@/components/sections";
import Explorer from "@/components/explorer";
import { Preferences } from "@/components/preferences";
import { Identity } from "@/components/identity";
import { PortalShell } from "@/components/portal";
import { isScreen, identityText } from "@/content/identity";
import { safePortal } from "../../../../packages/contracts";
type Props = {
  searchParams: Promise<{ course?: string | string[] }>;
  params: Promise<{ section: string }>;
};
async function identify({ params }: Props) {
  const { section } = await params;
  if (!has(pages, section)) notFound();
  return section;
}
export async function generateMetadata(props: Props) {
  const portal = safePortal("/" + (await props.params).section);
  if (portal) return { title: identityText[await getLocale()][portal] };
  const id = await identify(props);
  return metadataFor("/" + id, pages[id][0], pages[id][1]);
}
function Info({ id }: { id: Section }) {
  if (has(legal, id))
    return (
      <>
        <Alert>
          Draft outline only. Business and legal review is pending. This is not
          an effective policy.
        </Alert>
        <ul className="list-disc ps-6">
          {legal[id].map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </>
    );
  switch (id) {
    case "academies":
      return (
        <div className="cards">
          {Object.entries(departments).map(([key, [name, description]]) => (
            <Link className="card course" key={key} href={"/academies/" + key}>
              <Badge>
                {key === "quran" ? "Launch curriculum" : "Coming soon"}
              </Badge>
              <h2>{name} Academy</h2>
              <p>{description}</p>
            </Link>
          ))}
        </div>
      );
    case "teachers":
      return (
        <>
          <Teaching />
          <h2>Teacher directory</h2>
          <Directory profiles={[]} />
        </>
      );
    case "pricing":
      return (
        <>
          <h2>Proposed packages</h2>
          <Packages />
          <h2>Before you enroll</h2>
          <p>
            Monthly billing is proposed. The academy will confirm class
            frequency, lesson duration and fees for your chosen format before
            enrollment. Trial reservations are not open yet.
          </p>
        </>
      );
    case "about":
      return (
        <>
          <h2>One academic team</h2>
          <p>
            Burhan Academy selects its curriculum and plans to coordinate
            teacher assignments, timetables and family communication centrally.
            Start with Arabic letters or build on the recitation you already
            know.
          </p>
          <Action href="/mission">Our mission and vision</Action>
          <Teaching />
        </>
      );
    case "mission":
      return (
        <>
          <h2>Our mission</h2>
          <p>
            Help children and adults read with care, understand what they learn
            and practise regularly with guidance.
          </p>
          <h2>Our vision</h2>
          <p>
            Families across generations learning together through a connected
            path from beginner reading to advanced scholarship.
          </p>
          <Action href="/academies">Explore academies</Action>
        </>
      );
    case "faq":
      return <Accordion items={questions} />;
    case "support":
      return (
        <>
          <h2>Preparing for a lesson</h2>
          <p>
            Check that your browser can access the microphone. Test audio in a
            quiet room and choose a stable connection.
          </p>
          <Accordion items={questions} />
          <Action href="/contact">Contact options</Action>
        </>
      );
    case "contact":
      return (
        <>
          <h2>Admissions and support</h2>
          {process.env.ACADEMY_CONTACT_EMAIL ? (
            <a
              className="underline"
              href={"mailto:" + process.env.ACADEMY_CONTACT_EMAIL}
            >
              {process.env.ACADEMY_CONTACT_EMAIL}
            </a>
          ) : (
            <Empty>
              Contact channels will be published after approval. Please keep
              personal details private.
            </Empty>
          )}
          <div className="actions">
            <Action href="/support">Get help</Action>
            <Action secondary href="/faq">
              Browse FAQs
            </Action>
          </div>
        </>
      );
    case "resources":
      return (
        <>
          <h2>Before your first lesson</h2>
          <p>
            Choose a quiet space, set aside a notebook and decide what you would
            like to read more confidently. A short familiar passage can help
            start a conversation about your level.
          </p>
          <div className="actions">
            <Action href="/support">Device checklist</Action>
            <Action secondary href="/blog">
              Academy journal
            </Action>
          </div>
        </>
      );
    case "recruitment":
      return (
        <>
          <h2>Teaching at Burhan Academy</h2>
          <p>
            Our teaching model calls for clear demonstrations, patient
            correction and progress updates for families. The academy will
            coordinate classes and academic supervision.
          </p>
          <Empty>
            Applications are not open. No documents are being collected.
          </Empty>
        </>
      );

    case "blog":
      return (
        <>
          <Empty>Articles will appear here after editorial review.</Empty>
          <Action href="/courses">Explore courses</Action>
        </>
      );
  }
}
export default async function Page(props: Props) {
  const portal = safePortal("/" + (await props.params).section);
  if (portal) return <PortalShell portal={portal} locale={await getLocale()} />;
  const id = await identify(props),
    locale = await getLocale(),
    [title, description] = pages[id],
    t = words[locale];
  if (isScreen(id)) return <Identity key={id} locale={locale} screen={id} />;
  const courses = await catalogue.list();
  const slug =
    id === "book-trial" ? (await props.searchParams).course : undefined;
  const selected = courses.find(
    (c) => c.slug === slug && c.status === "launch",
  );
  if (slug !== undefined && !selected) notFound();
  const preview = id === "admissions" || id === "book-trial";
  return (
    <div lang="en" dir="ltr">
      <Intro
        translated={id === "book-trial" || has(t, id)}
        title={id === "book-trial" ? t.trial : has(t, id) ? t[id] : title}
        description={description}
        locale={locale}
      />
      <div className="wrap section-space flow">
        {id === "courses" ? (
          <>
            <p>
              Language and format filters show proposed options. Teaching
              languages, schedules and enrollment are subject to confirmation.
            </p>
            <Explorer courses={courses} locale={locale} />
          </>
        ) : preview ? (
          <>
            {id === "admissions" && (
              <>
                <Journey />
                <p>
                  Adults will manage their own enrollment. A parent or guardian
                  will manage a child’s account.
                </p>
              </>
            )}
            <Preferences
              key={selected?.slug ?? id}
              initial={selected?.title}
              timeZones={["UTC", ...Intl.supportedValuesOf("timeZone")]}
              trial={id === "book-trial"}
              locale={locale}
              courses={courses
                .filter((c) => c.status === "launch")
                .map((c) => c.title)}
            />
          </>
        ) : (
          <Info id={id} />
        )}
      </div>
      {["teachers", "pricing", "about"].includes(id) && <Final />}
    </div>
  );
}
