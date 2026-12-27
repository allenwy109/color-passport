"use client";

import { Play } from "lucide-react";
import { useState } from "react";
import { JsonLd } from "./structured-content";

const poster = "/yt-walkthrough-poster.webp";
const video = {
  "@context": "https://schema.org",
  "@type": "VideoObject",
  name: "Find your seasonal color palette from a daylight selfie",
  description:
    "A 35-second walkthrough showing how Tonefolio analyzes a natural-light photo to return your seasonal color palette, best shades, and metal pairings.",
  thumbnailUrl: "https://tonefolio.aiotfy.com" + poster,
  uploadDate: "2026-12-27",
  duration: "PT35S",
  embedUrl: "https://www.youtube-nocookie.com/embed/d_PONmMtxDY",
};

export default function Walkthrough() {
  const [playing, setPlaying] = useState(false);
  return (
    <section className="walkthrough" aria-labelledby="walkthrough-title">
      <JsonLd data={video} />
      <div>
        <span className="label">Video walkthrough</span>
        <h2 id="walkthrough-title">{video.name}</h2>
        <p>{video.description}</p>
      </div>
      <div className="walkthroughPlayer">
        {playing ? (
          <iframe
            src={video.embedUrl + "?autoplay=1&rel=0"}
            title={video.name}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            aria-label={`Play ${video.name}`}
            onClick={() => setPlaying(true)}
          >
            <img src={poster} width={540} height={960} loading="lazy" alt="" />
            <Play aria-hidden="true" fill="currentColor" />
          </button>
        )}
      </div>
    </section>
  );
}
