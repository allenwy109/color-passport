import { faqPageSchema, howToSchema } from "@/lib/schema";
import { GEO_GUIDES } from "@/lib/geo-content";
import {
  Breadcrumb,
  Instructions,
  JsonLd,
  Questions,
} from "../structured-content";
import { ScrollTable } from "../scroll-table";
import { notFound } from "next/navigation";
import { outfitGuides } from "../../lib/outfit-guides";
import { OutfitGuide } from "../guide-details";
import { guides } from "../../lib/guides";
import { SEASONS } from "../../lib/color-seasons";
import { pageMetadata } from "../page-metadata";
import { Bar } from "../palette";
const pages = [...GEO_GUIDES, ...guides, ...outfitGuides];
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => pages.map((g) => ({ guide: g.slug }));
type Props = { params: Promise<{ guide: string }> };
async function lookup({ params }: Props) {
  const { guide } = await params;
  return pages.find((g) => g.slug === guide) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const { title, description, slug } = await lookup(props);
  return pageMetadata(title, description, "/" + slug);
}
export default async function Guide(props: Props) {
  const g = await lookup(props);
  if ("kind" in g) return <OutfitGuide guide={g} />;
  if ("checklist" in g)
    return (
      <article>
        <Breadcrumb title={g.title} path={"/" + g.slug} />
        <JsonLd data={howToSchema(g.h1, g.description, g.checklist)} />
        <JsonLd data={faqPageSchema(g.faq)} />
        <div className="label">Tonefolio / Color guides</div>
        <h1>{g.h1}</h1>
        <p>{g.directAnswer}</p>
        <ScrollTable {...g} />
        {g.explanation && (
          <section>
            <h2>{g.explanationTitle}</h2>
            {g.explanation.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </section>
        )}
        <Instructions
          name={g.h1}
          description={g.description}
          steps={g.checklist}
        />
        {g.privacyNote && <p>{g.privacyNote}</p>}
        <Questions faq={g.faq} />
        <section>
          <h2>Related guides and resources</h2>
          <ul>
            {g.relatedLinks.map((path) => (
              <li key={path}>
                <a href={path}>
                  {path === "/"
                    ? "Try the free color test"
                    : path === "/privacy"
                      ? "Privacy Policy"
                      : pages.find((page) => "/" + page.slug === path)?.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </article>
    );
  return (
    <article>
      <Breadcrumb title={g.title} path={"/" + g.slug} />
      <JsonLd data={faqPageSchema(g.faq)} />
      <div className="label">Tonefolio / Color guides</div>
      <h1>{g.h1}</h1>
      {g.sections.map(({ heading, points }, index) => (
        <section key={heading}>
          <h2>{heading}</h2>
          {points.map((point, i) => (
            <div key={point}>
              <p>{point}</p>
              {index === 3 && g.slug.startsWith("asian") && (
                <a href="/" aria-label={point}>
                  <Bar season={SEASONS[i * 3 + 1]} />
                </a>
              )}
              {index === 2 &&
                g.slug.startsWith("12-") &&
                SEASONS.slice(i * 3, i * 3 + 3).map((s) => (
                  <a className="chart" href="/" key={s.id}>
                    {s.name} · {s.undertone}, {s.depthLevel.toLowerCase()}{" "}
                    value, {s.chromaLevel.toLowerCase()} chroma
                    <Bar season={s} />
                  </a>
                ))}
            </div>
          ))}
          {index === 3 && g.slug.startsWith("12-") && (
            <a href="/deep-autumn-vs-deep-winter">
              Compare Deep Autumn and Deep Winter
            </a>
          )}
          {index === 4 && g.slug.startsWith("mens") && (
            <>
              <a href="/olive-skin-color-analysis">Olive skin guide</a> ·{" "}
              <a href="/asian-skin-tone-color-palette">Asian skin guide</a>
            </>
          )}
          {!points.length && <a href="/">Try the free selfie test</a>}
        </section>
      ))}
      <Questions faq={g.faq} />
      <p>
        A selfie test is a fast starting point, not a replacement for in-person
        draping.
      </p>
      <p>Upload a daylight selfie or start with a sample profile.</p>
      <a className="primary" href="/">
        Try the free selfie test
      </a>
    </article>
  );
}
