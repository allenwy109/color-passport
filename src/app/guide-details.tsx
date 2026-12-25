import { faqPageSchema } from "@/lib/schema";
import { Breadcrumb, JsonLd, Questions } from "@/app/structured-content";
import type { ReactNode } from "react";
import { seasonPages, type FAQ } from "../lib/season-pages";
import { outfitGuides } from "../lib/outfit-guides";
import { Palette } from "./palette";

type Profile = (typeof seasonPages)[number];

export function Traits({ season: s }: Profile) {
  return (
    <dl className="traits">
      {Object.entries({
        Undertone: s.undertone,
        "Value / depth": s.depthLevel,
        Contrast: s.contrastLevel,
        Chroma: s.chromaLevel,
      }).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function GuideDetails({
  title,
  intro,
  faq,
  children,
  slug,
  path,
}: {
  title: string;
  intro: string;
  faq: FAQ[];
  children: ReactNode;
  slug: string;
  path: string;
}) {
  return (
    <article>
      <Breadcrumb title={title} path={path} />
      <JsonLd data={faqPageSchema(faq)} />
      <div className="label">Tonefolio / Color guides</div>
      <h1>{title}</h1>
      <p>{intro}</p>
      {children}
      <Questions faq={faq} />
      <a className="primary" href="/">
        Try the free selfie test
      </a>
      <section>
        <h2>Related guides</h2>
        <ul>
          <li>
            <a href="/12-seasons-color-guide">The 12 seasons color guide</a>
          </li>
          <li>
            <a href="/deep-autumn-vs-deep-winter">Deep Autumn vs Deep Winter</a>
          </li>
          {outfitGuides
            .filter((g) => g.slug !== slug)
            .map((g) => (
              <li key={g.slug}>
                <a href={"/" + g.slug}>{g.title}</a>
              </li>
            ))}
        </ul>
      </section>
    </article>
  );
}

function SeasonLink({ name, slug }: Profile) {
  return <a href={"/seasons/" + slug}>{name}</a>;
}

export function OutfitGuide({
  guide: g,
}: {
  guide: (typeof outfitGuides)[number];
}) {
  return (
    <GuideDetails {...g} path={"/" + g.slug}>
      {g.kind === "compare" ? (
        <section className="comparison">
          {g.pair.map((slug) => {
            const profile = seasonPages.find((p) => p.slug === slug)!;
            return (
              <div key={slug}>
                <h2>
                  <SeasonLink {...profile} />
                </h2>
                <Traits {...profile} />
                <Palette season={profile.season} />
                <p>{profile.season.summary}</p>
              </div>
            );
          })}
        </section>
      ) : (
        <section>
          <h2>
            {g.kind === "interview"
              ? "Interview outfits"
              : "Wedding guest pairings"}{" "}
            for all 12 seasons
          </h2>
          {seasonPages.map((profile) => {
            const [shirt, jacket, knit, statement, accent, base] =
              profile.season.coreSwatches;
            const interview = g.kind === "interview";
            const colors = interview
              ? [base, shirt, accent]
              : [statement, jacket, knit];
            return (
              <div key={profile.slug} className="outfit">
                <div>
                  <h3>
                    <SeasonLink {...profile} />
                  </h3>
                  <p>
                    {interview ? (
                      <>
                        {base.name} tailoring with shirting in{" "}
                        {shirt.name.toLowerCase()}. Add a touch of{" "}
                        {accent.name.toLowerCase()} at the neckline or pocket.
                      </>
                    ) : (
                      <>
                        Try {statement.name.toLowerCase()} for a dress or
                        jumpsuit with {jacket.name.toLowerCase()} accessories.
                        For a suit, pair {jacket.name.toLowerCase()} with a tie
                        in {knit.name.toLowerCase()}.
                      </>
                    )}
                  </p>
                </div>
                <span className="bar">
                  {colors.map((c) => (
                    <i
                      key={c.hex}
                      style={{ background: c.hex }}
                      title={c.name + " " + c.hex}
                    />
                  ))}
                </span>
              </div>
            );
          })}
        </section>
      )}
    </GuideDetails>
  );
}
