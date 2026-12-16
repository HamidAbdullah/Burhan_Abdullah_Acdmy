import Link from "next/link";
import Image from "next/image";
import {
  BookOpen,
  BookMarked,
  AudioLines,
  Brain,
  Languages,
  ArrowUpRight,
  GraduationCap,
} from "lucide-react";
import { Action, Accordion, Badge, Empty } from "./ui/kit";
import { words, plans, questions, steps, type Locale } from "@/content/site";
import { availability, type Course } from "@/content/catalogue";
export function Crumbs({
  translated = false,
  title,
  back,
  locale,
}: {
  translated?: boolean;
  title: string;
  back?: "courses" | "academies";
  locale: Locale;
}) {
  const t = words[locale];
  return (
    <nav
      dir={locale === "en" ? "ltr" : "rtl"}
      lang={locale}
      aria-label="Breadcrumb"
      className="crumbs"
    >
      <Link href="/">{t.home}</Link>
      {back && (
        <>
          {" "}
          / <Link href={"/" + back}>{t[back]}</Link>
        </>
      )}{" "}
      /{" "}
      <span
        aria-current="page"
        lang={translated ? locale : "en"}
        dir={translated && locale !== "en" ? "rtl" : "ltr"}
      >
        {title}
      </span>
    </nav>
  );
}
export function Intro({
  translated = false,
  title,
  description,
  locale,
  back,
}: {
  translated?: boolean;
  title: string;
  description: string;
  locale: Locale;
  back?: "courses" | "academies";
}) {
  return (
    <section className="intro">
      <div className="wrap">
        <Crumbs {...{ translated, title, locale, back }} />
        <h1
          lang={translated ? locale : "en"}
          dir={translated && locale !== "en" ? "rtl" : "ltr"}
        >
          {title}
        </h1>
        <p lang="en" dir="ltr">
          {description}
        </p>
      </div>
    </section>
  );
}
const icons: Record<string, typeof BookOpen> = {
  "noorani-qaida": BookOpen,
  "quran-nazra": BookMarked,
  tajweed: AudioLines,
  hifz: Brain,
};
export function CourseCard({ course: c }: { course: Course }) {
  const Icon = icons[c.slug] || Languages;
  return (
    <Link
      className="card course"
      lang="en"
      dir="ltr"
      href={"/courses/" + c.slug}
    >
      <div className="flex items-center justify-between">
        <span className="tile">
          <Icon size={27} />
        </span>
        <ArrowUpRight size={20} />
      </div>
      <h3>{c.title}</h3>
      <p>{c.description}</p>
      <small>
        {c.level} · {availability(c)}
      </small>
    </Link>
  );
}
export function Journey() {
  return (
    <ol className="steps">
      {steps.map((s, i) => (
        <li key={s}>
          <span>{String(i + 1).padStart(2, "0")}</span>
          {s}
        </li>
      ))}
    </ol>
  );
}
export function Packages() {
  return (
    <div className="cards three">
      {plans.map(([title, copy]) => (
        <article key={title} className="card">
          <h3>{title}</h3>
          <p>{copy}</p>
          <small>Fees confirmed before enrollment</small>
        </article>
      ))}
    </div>
  );
}
export function Teaching() {
  return (
    <div className="split">
      <div>
        <p className="eyebrow">Our teachers</p>
        <h2>Listen, practise, reflect</h2>
      </div>
      <div>
        <p>
          A teacher models a short passage, listens as you repeat it and helps
          you choose one thing to practise between lessons. Burhan Academy plans
          to assign teachers around each learner’s level and timetable.
        </p>
        <Action href="/recruitment" secondary>
          Teach with us
        </Action>
      </div>
    </div>
  );
}
export type Profile = {
  name: string;
  photo?: string;
  qualifications: string;
  experience: string;
  languages: string[];
  specializations: string[];
  verified: boolean;
  method: string;
};
export function Directory({ profiles }: { profiles: Profile[] }) {
  return profiles.length ? (
    <div className="cards">
      {profiles.map((p) => (
        <article className="card" key={p.name}>
          {p.photo && (
            <Image src={p.photo} alt={p.name} width={160} height={160} />
          )}
          <h3>{p.name}</h3>
          {p.verified && <Badge>Academically verified</Badge>}
          <p>
            {p.qualifications} · {p.experience}
          </p>
          <p>
            {p.languages.join(", ")} · {p.specializations.join(", ")}
          </p>
          <p>{p.method}</p>
        </article>
      ))}
    </div>
  ) : (
    <Empty>
      Teacher profiles will appear here after academic review and publication
      approval.
    </Empty>
  );
}
export function FAQ() {
  return (
    <div className="split">
      <h2>Frequently asked questions</h2>
      <Accordion items={questions} />
    </div>
  );
}
export function Final() {
  return (
    <section className="final">
      <div className="wrap split">
        <div>
          <GraduationCap size={36} />
          <h2>Plan your first lesson</h2>
          <p>Preview your preferences before trial booking opens.</p>
        </div>
        <div className="actions">
          <Action href="/book-trial">Book a Free Trial</Action>
          <Link href="/admissions">View admissions</Link>
        </div>
      </div>
    </section>
  );
}
