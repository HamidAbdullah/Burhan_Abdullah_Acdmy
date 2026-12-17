"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useEffect } from "react";
import { Menu, X, Globe, ChevronDown } from "lucide-react";
import {
  navigation,
  departments,
  languages,
  words,
  type Locale,
} from "@/content/site";

export function Language({ locale }: { locale: Locale }) {
  return (
    <label className="language">
      <Globe size={17} aria-hidden />
      <span aria-hidden>{locale.toUpperCase()}</span>
      <select
        aria-label={words[locale].language}
        value={locale}
        onChange={(e) => {
          document.cookie =
            "academy-language=" + e.target.value + "; Path=/; SameSite=Lax";
          window.location.reload();
        }}
      >
        {Object.entries(languages).map(([code, name]) => (
          <option key={code} value={code} lang={code}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Header({ locale }: { locale: Locale }) {
  const t = words[locale],
    path = usePathname(),
    drawer = useRef<HTMLDialogElement>(null),
    dropdown = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function dismiss(e: Event) {
      const el = dropdown.current;
      if (el && !el.contains(e.target as Node)) el.open = false;
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);
  function close() {
    drawer.current?.close();
    if (dropdown.current) dropdown.current.open = false;
  }
  const links = Object.entries(navigation).map(([key, url]) => (
    <Link
      key={key}
      onClick={close}
      aria-current={path === url ? "page" : undefined}
      href={url}
    >
      {t[key as keyof typeof navigation]}
    </Link>
  ));
  const login = (
    <Link href="/login" onClick={close}>
      {t.login}
    </Link>
  );
  const trial = (
    <Link className="action" href="/book-trial" onClick={close}>
      <span>
        {t.trial}
        <small className="block text-xs">{t.preview}</small>
      </span>
    </Link>
  );
  return (
    <header className="mast">
      <div className="wrap header-row">
        <Link href="/" className="brand">
          <svg viewBox="0 0 48 50" width="43" height="46" aria-hidden="true">
            <path
              fill="#062d26"
              d="M24 0Q3 10 3 23V42L24 49L45 42V23Q45 10 24 0Z"
            />
            <path
              fill="none"
              stroke="#D9BC7C"
              strokeWidth="2"
              d="M9 24L24 30L39 24V37L24 43L9 37ZM24 30V43M13 20L24 25L35 20"
            />
            <path
              fill="#D9BC7C"
              d="M24 7L26 13L32 15L26 17L24 23L22 17L16 15L22 13Z"
            />
          </svg>
          <span>
            {t.brand}
            <small lang="en" dir="ltr">
              Burhan Academy
            </small>
          </span>
        </Link>
        <nav className="desktop">
          {links.slice(0, 2)}
          <details
            ref={dropdown}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                close();
                dropdown.current?.querySelector("summary")?.focus();
              }
            }}
          >
            <summary>
              {t.academies}
              <ChevronDown size={15} />
            </summary>
            <div className="dropdown">
              {links[2]}
              {Object.entries(departments).map(([id, [name]]) => (
                <Link
                  key={id}
                  lang="en"
                  dir="ltr"
                  onClick={close}
                  href={"/academies/" + id}
                >
                  {name} Academy
                </Link>
              ))}
            </div>
          </details>
          {links.slice(3)}
        </nav>
        <div className="utilities">
          <Language locale={locale} />
          <div className="desktop">
            {login}
            {trial}
          </div>
          <button
            aria-label={t.menu}
            className="mobile icon"
            aria-haspopup="dialog"
            onClick={() => drawer.current?.showModal()}
          >
            <Menu />
          </button>
        </div>
        <dialog
          className="drawer"
          aria-label={t.menu}
          ref={drawer}
          onClick={(e) => {
            if (e.target === drawer.current) close();
          }}
        >
          <div>
            <button
              className="icon ms-auto"
              aria-label={t.close}
              onClick={close}
            >
              <X />
            </button>
            <nav>
              {links}
              {login}
              {trial}
            </nav>
          </div>
        </dialog>
      </div>
    </header>
  );
}
