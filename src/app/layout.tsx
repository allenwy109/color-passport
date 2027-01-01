import BillingAccount from "./BillingAccount";
import { DM_Sans, DM_Mono } from "next/font/google";
import { BRAND, CONTACT, SITE } from "@/lib/brand";
import { GEO_GUIDES } from "@/lib/geo-content";
import { outfitGuides } from "@/lib/outfit-guides";
import { guides } from "@/lib/guides";
import { PostHogInit } from "./posthog-init";
import { Views } from "./views";
import "./globals.css";
const tools = [
  ["LocalLedger", "https://localledger.aiotfy.com/"],
  ["W9Ready", "https://w9ready.aiotfy.com/"],
  ["KitPick", "https://kitpick.aiotfy.com/"],
  ["MemorialCard", "https://memorialcard.aiotfy.com/"],
  ["StockLabel", "https://stocklabel.aiotfy.com/"],
  ["DepositProof", "https://depositproof.aiotfy.com/"],
  ["RedactLocal", "https://redact.aiotfy.com/"],
  ["VisaTimeline", "https://visatimeline.aiotfy.com/"],
  ["BundleIndex", "https://bundleindex.aiotfy.com/"],
  ["BriefDeck", "https://briefdeck.aiotfy.com/"],
  ["SeatPatch", "https://seatpatch.aiotfy.com/"],
  ["Sutra", "https://sutravedic.com/"],
];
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
  title: BRAND,
  description:
    "Find your color season with a daylight selfie or five questions. Save six signature shades and a personal Color Passport.",
  openGraph: {
    type: "website" as const,
    siteName: BRAND,
    title: BRAND,
    description:
      "Find your color season with a daylight selfie or five questions. Save six signature shades and a personal Color Passport.",
    images: [{ url: "/og-tonefolio.png", width: 1200, height: 630, alt: BRAND }],
  },
  twitter: {
    card: "summary_large_image" as const,
    title: BRAND,
    description:
      "Find your color season with a daylight selfie or five questions. Save six signature shades and a personal Color Passport.",
    images: ["/og-tonefolio.png"],
  },
};
import HqControls, {RelatedTool} from "./HqControls";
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
              <a href="/#guides">Guides</a>
              <a href="/privacy">Privacy</a>
              <a href="/#pricing">Pricing</a>
            </nav>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <RelatedTool /><HqControls />
        <footer className="wrap" id="guides">
          <div className="footerBrand">
            <strong>{BRAND}</strong>
            <small>by Aiotfy</small>
            <a href={"mailto:" + CONTACT}>{CONTACT}</a>
            <a href="/privacy">Privacy Policy</a>
          </div>
          <div>
            <h2 className="label">Guides</h2>
            <div className="links">
              {[...GEO_GUIDES, ...guides, ...outfitGuides].map((g) => (
                <a key={g.slug} href={"/" + g.slug}>
                  {"h1" in g ? g.h1 : g.title}
                </a>
              ))}
            </div>
          </div>
          <div>
            <h2 className="label">More Aiotfy Tools</h2>
            <div className="links tools">
              {tools.map(([name, url]) => (
                <a key={url} href={url}>
                  {name}
                </a>
              ))}
            </div>
          </div>
        </footer>
        {process.env.NEXT_PUBLIC_BILLING_ORIGIN && (
          <BillingAccount product="tonefolio" origin="https://tonefolio.aiotfy.com" />
        )}
      </body>
    </html>
  );
}
