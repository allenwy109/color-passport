import { DM_Sans, DM_Mono } from "next/font/google";
import { BRAND, CONTACT, SITE } from "@/lib/brand";
import { guides } from "@/lib/guides";
import { pageMetadata } from "./page-metadata";
import { PostHogInit } from "./posthog-init";
import { Views } from "./views";
import "./globals.css";
const sans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-dm-sans",
});
const mono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
});
export const metadata = {
  icons: { icon: "/favicon.svg" },
  metadataBase: new URL(SITE),
  ...pageMetadata(
    BRAND,
    "Find your color season with a daylight selfie or five questions. Save six signature shades and a personal Color Passport.",
    "/",
  ),
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable + " " + mono.variable}>
      <body>
        <PostHogInit />
        <Views />
        <header>
          <div className="wrap row">
            <a href="/" className="logo">
              <img
                src="/logo-lockup-light.svg"
                alt="Tonefolio"
                width={198}
                height={64}
              />
            </a>
            <nav>
              <a href="#guides">Guides</a>
              <a href="/#pricing">Pricing</a>
            </nav>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer className="wrap" id="guides">
          <div>
            <strong>{BRAND}</strong>
            <p>
              <a href={"mailto:" + CONTACT}>{CONTACT}</a>
            </p>
            <small>by Aiotfy</small>
          </div>
          <div className="links">
            {guides.map((g) => (
              <a key={g.slug} href={"/" + g.slug}>
                {g.h1}
              </a>
            ))}
          </div>
        </footer>
      </body>
    </html>
  );
}
