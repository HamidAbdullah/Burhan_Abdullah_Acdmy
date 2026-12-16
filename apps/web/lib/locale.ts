import { cookies } from "next/headers";
import type { Locale } from "@/content/site";
export async function getLocale(): Promise<Locale> {
  const value = (await cookies()).get("academy-language")?.value;
  return value === "ar" || value === "ur" ? value : "en";
}
