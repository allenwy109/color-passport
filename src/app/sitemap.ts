import { GEO_GUIDES } from "../lib/geo-content";
import { SITE } from "../lib/brand";
import { guides } from "../lib/guides";
import { outfitGuides } from "../lib/outfit-guides";
import { seasonPages } from "../lib/season-pages";
export default function sitemap() {
  return [
    "",
    "privacy",
    ...[...GEO_GUIDES, ...guides, ...outfitGuides].map((g) => g.slug),
    ...seasonPages.map((p) => "seasons/" + p.slug),
  ].map((slug) => ({
    url: new URL("/" + slug, SITE).href,
  }));
}
