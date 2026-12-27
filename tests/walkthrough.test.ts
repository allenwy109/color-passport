import { statSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import Home from "../src/app/page";
import { schemas } from "./json-ld";

const html = renderToStaticMarkup(Home());
const name = "Find your seasonal color palette from a daylight selfie";
const description =
  "A 35-second walkthrough showing how Tonefolio analyzes a natural-light photo to return your seasonal color palette, best shades, and metal pairings.";

it("matches the visible walkthrough to the homepage VideoObject", () => {
  const videos = schemas(html).filter((block) => block["@type"] === "VideoObject");
  expect(videos).toEqual([
    {
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name,
      description,
      thumbnailUrl: "https://tonefolio.aiotfy.com/yt-walkthrough-poster.webp",
      uploadDate: "2026-12-27",
      duration: "PT35S",
      embedUrl: "https://www.youtube-nocookie.com/embed/d_PONmMtxDY",
    },
  ]);
  expect(videos[0]).not.toHaveProperty("contentUrl");
  expect(JSON.stringify(videos)).not.toMatch(/[!\u2013\u2014]/);
  expect(html).toContain(`<h2 id="walkthrough-title">${name}</h2>`);
  expect(html).toContain(`<p>${description}</p>`);
});

it("initially loads only the local poster for the play button", () => {
  expect(statSync("public/yt-walkthrough-poster.webp").size).toBeGreaterThan(0);
  const markup = html.replace(/<script type="application\/ld\+json">.*?<\/script>/gs, "");
  expect(markup).not.toMatch(/<iframe\b|youtube(?:-nocookie)?\.com|ytimg\.com/i);
  expect(markup).toContain(`<button type="button" aria-label="Play ${name}"><img`);
  const poster = markup.match(/<img [^>]*src="\/yt-walkthrough-poster.webp"[^>]*>/)?.[0];
  expect(poster).toContain('width="540"');
  expect(poster).toContain('height="960"');
  expect(poster).toContain('loading="lazy"');
});
