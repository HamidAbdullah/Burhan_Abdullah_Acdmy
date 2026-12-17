"use client";
import { useRef, useState } from "react";
import { Alert, Badge, Select } from "./ui/kit";
import { Button } from "./ui/button";
import { formText, words, type Locale } from "@/content/site";
export function Preferences({
  initial,
  courses,
  locale,
  trial,
  timeZones,
}: {
  initial?: string;
  courses: string[];
  locale: Locale;
  trial: boolean;
  timeZones: string[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [values, update] = useState<Record<string, string>>({
    3: initial ?? "",
  });
  const t = words[locale];
  const f = formText[locale];
  const options = [
    [f.adult, f.guardian],
    ["English", "اردو", "العربية"],
    f.times,
    courses,
    timeZones,
  ];
  return (
    <section
      className="card preview"
      lang={locale}
      dir={locale === "en" ? "ltr" : "rtl"}
    >
      <Badge>{t.preview}</Badge>
      <h2>{trial ? f.trial : f.admissions}</h2>
      <Alert>{f.warning}</Alert>
      <form
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          dialog.current?.showModal();
        }}
      >
        <div className="fields">
          {options.map((list, key) => (
            <Select
              key={key}
              required
              label={f.labels[key]}
              placeholder={f.choice}
              values={list}
              value={values[key] || ""}
              update={(value) => update({ ...values, [key]: value })}
            />
          ))}
        </div>
        <label className="check">
          <input type="checkbox" required />
          {f.consent}
        </label>
        <Button type="submit">{t.review}</Button>
      </form>
      <dialog ref={dialog} aria-labelledby="preview-title">
        <h2 id="preview-title">{f.title}</h2>
        <dl>
          {f.labels.map((label, key) => (
            <div key={key}>
              <dt>{label}</dt>
              <dd>{values[key]}</dd>
            </div>
          ))}
        </dl>
        <p>{f.result}</p>
        <Button onClick={() => dialog.current?.close()}>{t.edit}</Button>
      </dialog>
    </section>
  );
}
