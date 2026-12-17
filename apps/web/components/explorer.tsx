"use client";
import { useState } from "react";
import { words, type Locale } from "@/content/site";
import type { Course } from "@/content/catalogue";
import { CourseCard } from "./sections";
import { Select, Empty } from "./ui/kit";
const fields = {
  category: "Category",
  level: "Level",
  ages: "Age group",
  languages: "Language preference",
  formats: "Class format",
  status: "Availability",
};
export default function Explorer({
  courses,
  locale,
}: {
  courses: Course[];
  locale: Locale;
}) {
  const [q, setQ] = useState(""),
    [filters, setFilters] = useState<Record<string, string>>({});
  const t = words[locale];
  const keys = Object.keys(fields) as (keyof typeof fields)[];
  function options(c: Course, k: keyof typeof fields) {
    const value = c[k];
    if (k === "status")
      return [
        {
          launch: "Launch program",
          planned: "Coming soon",
          conditional: "Conditional",
        }[c.status],
      ];
    return Array.isArray(value) ? value : [value];
  }
  const results = courses.filter(
    (c) =>
      (c.title + " " + c.description + " " + c.category)
        .toLowerCase()
        .includes(q.trim().toLowerCase()) &&
      keys.every((k) => !filters[k] || options(c, k).includes(filters[k])),
  );
  return (
    <div dir={locale === "en" ? "ltr" : "rtl"} lang={locale}>
      <section className="card filters">
        <label>
          {t.search}
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <details>
          <summary>{t.filters}</summary>
          <div className="fields" lang="en" dir="ltr">
            {keys.map((k) => (
              <Select
                key={k}
                label={fields[k]}
                placeholder="All"
                values={[...new Set(courses.flatMap((c) => options(c, k)))]}
                value={filters[k] || ""}
                update={(v) => setFilters({ ...filters, [k]: v })}
              />
            ))}
          </div>
        </details>
        <button
          className="underline"
          onClick={() => {
            setQ("");
            setFilters({});
          }}
        >
          {t.clear}
        </button>
      </section>
      <h2 className="sr-only">{t.courses}</h2>
      <p role="status">
        {t.courses} · {new Intl.NumberFormat(locale).format(results.length)}
      </p>
      {results.length ? (
        <div className="cards">
          {results.map((c) => (
            <CourseCard key={c.slug} course={c} />
          ))}
        </div>
      ) : (
        <Empty>{t.empty}</Empty>
      )}
    </div>
  );
}
