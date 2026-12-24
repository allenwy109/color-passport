import { SITE } from "../lib/brand";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/success", "/api/"] },
    sitemap: new URL("/sitemap.xml", SITE).href,
  };
}
