import { notFound } from "next/navigation";
import { seasonPages } from "../../../lib/season-pages";
import { GuideDetails, Traits } from "../../guide-details";
import { pageMetadata } from "../../page-metadata";
import { Palette, StyleNotes } from "../../palette";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () =>
  seasonPages.map(({ slug }) => ({ season: slug }));

type Props = { params: Promise<{ season: string }> };
async function lookup({ params }: Props) {
  const { season } = await params;
  return seasonPages.find((p) => p.slug === season) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const { slug, title, description } = await lookup(props);
  return pageMetadata(title, description, "/seasons/" + slug);
}
export default async function SeasonPage(props: Props) {
  const profile = await lookup(props);
  const { season: s, name } = profile;
  const index = seasonPages.indexOf(profile);
  const sisters = seasonPages.filter(
    (p, i) =>
      p !== profile &&
      (p.season.family === s.family ||
        Math.abs(index - i) === 1 ||
        Math.abs(index - i) === seasonPages.length - 1),
  );
  const alias =
    s.name === name ? "" : name + " is also called " + s.name + ". ";
  return (
    <GuideDetails
      {...profile}
      path={"/seasons/" + profile.slug}
      intro={alias + s.summary}
    >
      <Traits {...profile} />
      <p>{s.oliveNote}</p>
      <h2>Six signature colors</h2>
      <Palette season={s} />
      <a className="primary" href="/">
        Try the free selfie test
      </a>
      <section>
        <h2>Full {name} palette, 30 colors</h2>
        {Array.from(new Set(s.fullPalette.map((c) => c.category))).map(
          (category) => (
            <div key={category}>
              <h3>{category}</h3>
              <div className="palette">
                {s.fullPalette
                  .filter((c) => c.category === category)
                  .map((c) => (
                    <div key={c.hex}>
                      <div className="chip" style={{ background: c.hex }} />
                      <strong>{c.name}</strong>
                      <code>{c.hex}</code>
                    </div>
                  ))}
              </div>
            </div>
          ),
        )}
      </section>
      <section>
        <h2>Six colors to avoid and what to wear instead</h2>
        {s.avoidColors.map((c) => (
          <div key={c.hex}>
            <h3>
              <span className="avoid" style={{ background: c.hex }} />
              {c.name} to {c.alternative}
            </h3>
            <p>{c.reason}</p>
          </div>
        ))}
      </section>
      <section>
        <h2>Styling {name}</h2>
        <h3>Womenswear</h3>
        <StyleNotes season={s} mode="womenswear" />
        <h3>Menswear</h3>
        <StyleNotes season={s} mode="menswear" full />
      </section>
      <section>
        <h2>Sister and neighboring seasons</h2>
        <ul>
          {sisters.map((p) => (
            <li key={p.slug}>
              <a href={"/seasons/" + p.slug}>{p.name}</a> · {p.season.tagline}
            </li>
          ))}
        </ul>
      </section>
    </GuideDetails>
  );
}
