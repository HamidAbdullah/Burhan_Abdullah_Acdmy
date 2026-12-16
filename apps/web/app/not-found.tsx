import { Action } from "@/components/ui/kit";
export default function NotFound() {
  return (
    <section className="wrap section-space" lang="en" dir="ltr">
      <p className="eyebrow">404</p>
      <h1>Page not found</h1>
      <p>Try a different course or return to the homepage.</p>
      <Action href="/">Back home</Action>
    </section>
  );
}
