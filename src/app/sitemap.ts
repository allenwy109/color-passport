import { SITE } from "../lib/brand";
import { guides } from "../lib/guides";
export default function sitemap() {
  return ["", ...guides.map((g) => g.slug)].map((slug) => ({
    url: new URL("/" + slug, SITE).href,
  }));
}
