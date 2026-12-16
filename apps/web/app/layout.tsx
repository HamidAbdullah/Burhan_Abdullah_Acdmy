import "./globals.css";
import { english } from "./messages";
export const metadata = {
  title: english.name,
  description: english.description,
  robots: { index: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={english.locale} dir="ltr">
      <body>{children}</body>
    </html>
  );
}
