import Status from "../status";
import { english as copy } from "../messages";
export default function Page() {
  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-8 sm:px-14">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-primary/20 pb-6">
        <strong className="font-serif text-lg sm:text-2xl">
          ✧ {copy.name}
        </strong>
        <span className="text-xs uppercase tracking-widest">Development</span>
      </header>
      <section className="grid flex-1 items-center gap-10 py-12 md:grid-cols-[1.2fr_1fr]">
        <section>
          <p className="mb-6 text-xs font-bold uppercase tracking-[.18em]">
            {copy.description}
          </p>
          <h1 className="font-serif text-[clamp(3rem,8vw,7rem)] leading-[.95] tracking-tight">
            {copy.tagline.map((word) => (
              <span key={word} className="block even:italic">
                {word}
              </span>
            ))}
          </h1>
          <Status />
        </section>
        <svg
          aria-hidden="true"
          className="mx-auto w-full max-w-md"
          viewBox="0 0 400 480"
        >
          <path
            fill="var(--color-primary)"
            d="M0 480V220Q0 95 200 0Q400 95 400 220V480Z"
          />
          <g
            fill="none"
            stroke="var(--color-accent)"
            transform="translate(200 270)"
          >
            {Array.from({ length: 16 }, (_, i) => (
              <path
                key={i}
                transform={"rotate(" + i * 22.5 + ")"}
                d="M0 -178L68 -68L0 0L-68 -68Z M0 -130L30 -74L0 -30L-30 -74Z"
              />
            ))}
            <circle r="178" />
            <circle r="185" />
          </g>
        </svg>
      </section>
      <footer className="border-t border-primary/20 pt-5 text-sm">
        A01 · Engineering foundation
      </footer>
    </div>
  );
}
