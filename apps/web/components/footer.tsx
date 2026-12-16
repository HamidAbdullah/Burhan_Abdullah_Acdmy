import Link from "next/link";
import { has, pages, words, type Locale, type Section } from "@/content/site";
import { Language } from "./navigation";
export function Footer({ locale }: { locale: Locale }) {
  const t = words[locale];
  const groups: [string, Section[]][] = [
    [t.academies, ["academies", "courses", "teachers", "resources", "blog"]],
    [t.admissions, ["admissions", "book-trial", "pricing", "login"]],
    [t.about, ["about", "mission", "recruitment", "contact", "support", "faq"]],
    [t.policy, ["privacy", "terms", "refunds", "safeguarding"]],
  ];
  const social = process.env.ACADEMY_SOCIAL_URL;
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="columns">
          <div>
            <strong className="text-xl">{t.brand}</strong>
            <p>{t.tag}</p>
            <Language locale={locale} />
            {social?.startsWith("https://") && <a href={social}>Social</a>}
          </div>
          {groups.map(([heading, ids]) => (
            <div key={heading}>
              <strong>{heading}</strong>
              {ids.map((id) => (
                <Link
                  key={id}
                  href={"/" + id}
                  dir={
                    locale !== "en" && (has(t, id) || id === "book-trial")
                      ? "rtl"
                      : "ltr"
                  }
                  lang={has(t, id) || id === "book-trial" ? locale : "en"}
                >
                  {id === "book-trial"
                    ? t.trial
                    : has(t, id)
                      ? t[id]
                      : pages[id][0]}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <p className="border-t border-white/25 mt-10 pt-6" lang="en" dir="ltr">
          © {new Date().getFullYear()} Burhan Abdullah · Global Islamic
          Education Academy
        </p>
      </div>
    </footer>
  );
}
