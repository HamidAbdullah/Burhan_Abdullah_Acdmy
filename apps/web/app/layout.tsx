import "@fontsource-variable/plus-jakarta-sans/index.css";
import "@fontsource-variable/noto-naskh-arabic/index.css";
import "@fontsource-variable/noto-nastaliq-urdu/index.css";
import "./globals.css";
import { Header } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { getLocale } from "@/lib/locale";
import { words } from "@/content/site";
export const metadata = {
  title: { default: "Burhan Abdullah", template: "%s | Burhan Abdullah" },
  robots: { index: false, follow: false },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  return (
    <html lang={locale} dir={locale === "en" ? "ltr" : "rtl"}>
      <body>
        <a className="skip" href="#content">
          {words[locale].skip}
        </a>
        <Header locale={locale} />
        {locale !== "en" && <p className="notice">{words[locale].notice}</p>}
        <main id="content">{children}</main>
        <Footer locale={locale} />
      </body>
    </html>
  );
}
