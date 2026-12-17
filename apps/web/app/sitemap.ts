import { isScreen } from "@/content/identity";
import { base } from "@/lib/seo";
import { pages, departments } from "@/content/site";
import { catalogue } from "@/content/catalogue";
export default async function sitemap() {
  if (!base) return [];
  return [
    "/",
    ...Object.keys(pages)
      .filter(
        (p) =>
          !isScreen(p) &&
          !["terms", "privacy", "refunds", "safeguarding"].includes(p),
      )
      .map((p) => "/" + p),
    ...Object.keys(departments).map((p) => "/academies/" + p),
    ...(await catalogue.list()).map((c) => "/courses/" + c.slug),
  ].map((path) => ({ url: base + path }));
}
