import type { Season, Mode } from "../lib/color-seasons";
export function Bar({ season }: { season: Season }) {
  return (
    <span className="bar">
      {season.coreSwatches.map((c) => (
        <i
          title={c.name + " " + c.hex}
          key={c.hex}
          style={{ background: c.hex }}
        />
      ))}
    </span>
  );
}
export function Palette({
  season: s,
  full = false,
}: {
  season: Season;
  full?: boolean;
}) {
  return (
    <div className={full ? "palette full" : "palette"}>
      {(full ? s.fullPalette : s.coreSwatches).map((c) => (
        <div key={c.hex}>
          <div className="chip" style={{ background: c.hex }} />
          <strong>{c.name}</strong>
          <code>{c.hex}</code>
          <small>{"role" in c ? c.role : c.category}</small>
        </div>
      ))}
    </div>
  );
}
export function StyleNotes({
  season: s,
  mode,
  full,
}: {
  season: Season;
  mode: Mode;
  full?: boolean;
}) {
  const w = s.womenswearBeauty,
    m = s.menswearGuide;
  const notes =
    mode === "menswear"
      ? [m.shirting, m.suiting, m.casual, m.accessories]
      : [...w.wardrobe, w.metals, w.makeup, w.hair];
  return <p>{notes.slice(0, full ? undefined : 2).join(" ")}</p>;
}
