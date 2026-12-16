import type { Metadata } from "next";
const origin = process.env.ACADEMY_SITE_URL;
export const base = origin?.startsWith("https://")
  ? new URL(origin).origin
  : undefined;
export function metadataFor(
  path: string,
  title: string,
  description: string,
): Metadata {
  const url = base ? base + path : undefined;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      url,
      siteName: "Burhan Abdullah",
    },
    alternates: url ? { canonical: url } : undefined,
    twitter: { card: "summary", title, description },
    robots: { index: false, follow: false },
  };
}
