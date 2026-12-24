import { PDFDocument, StandardFonts, rgb, type PDFPage } from "pdf-lib";
import { BRAND, CONTACT } from "../brand";
import { findSeason, type Season } from "../color-seasons";
const color = (hex: string) =>
  rgb(
    parseInt(hex.slice(1, 3), 16) / 255,
    parseInt(hex.slice(3, 5), 16) / 255,
    parseInt(hex.slice(5), 16) / 255,
  );
const ink = "#141517",
  accent = "#1F4E68",
  muted = "#4A4D52",
  rule = "#D8DADF";
export async function generateColorPassportPdf(input: Season | string) {
  const s = typeof input === "string" ? findSeason(input) : input;
  if (!s) throw Error("Unknown season");
  const pdf = await PDFDocument.create();
  pdf.setTitle(BRAND + " / " + s.name);
  pdf.setAuthor(BRAND);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const mono = await pdf.embedFont(StandardFonts.Courier);
  let page: PDFPage;
  function box(x: number, y: number, w: number, h: number, hex: string) {
    page.drawRectangle({
      x,
      y: 842 - y - h,
      width: w,
      height: h,
      color: color(hex),
    });
  }
  function text(
    value: string,
    x: number,
    y: number,
    size = 12,
    font = regular,
    hex = ink,
    width = 504,
  ) {
    let line = "";
    for (const word of value.split(" ")) {
      const next = line ? line + " " + word : word;
      if (line && font.widthOfTextAtSize(next, size) > width) {
        page.drawText(line, { x, y: 842 - y, size, font, color: color(hex) });
        line = word;
        y += size * 1.38;
      } else line = next;
    }
    page.drawText(line, { x, y: 842 - y, size, font, color: color(hex) });
  }
  function start(title: string) {
    page = pdf.addPage([600, 842]);
    s!.coreSwatches.forEach((c, i) => box(i * 100, 0, 100, 10, c.hex));
    text(BRAND, 48, 55, 14, bold, accent);
    text(s!.passportId, 484, 55, 12, mono, accent);
    text(title, 48, 122, pdf.getPageCount() === 1 ? 50 : 29, bold);
    box(48, 780, 504, 1, rule);
    text(CONTACT, 48, 806, 10, mono, muted);
    text(
      s!.name + "   /   0" + pdf.getPageCount() + " OF 05",
      340,
      806,
      10,
      mono,
      muted,
    );
  }
  start(s.name);
  text(s.tagline, 48, 166, 21, regular, accent);
  text(s.summary, 48, 205, 14, regular, muted);
  ["UNDERTONE", "VALUE", "CHROMA"].forEach((label, i) => {
    text(label, 48 + i * 170, 290, 11, mono, accent);
    text(
      [s.undertone, s.depthLevel, s.chromaLevel][i],
      48 + i * 170,
      319,
      19,
      bold,
    );
  });
  s.coreSwatches.forEach((c, i) => {
    const x = 48 + (i % 3) * 172,
      y = 370 + Math.floor(i / 3) * 184;
    box(x, y, 160, 110, c.hex);
    text(c.name, x, y + 133, 15, bold);
    text(c.hex + " / " + c.role, x, y + 153, 11, mono, muted);
  });
  const w = s.womenswearBeauty,
    m = s.menswearGuide;
  start("Undertone & Contrast Diagnosis");
  const collar =
    s.contrastLevel === "Low"
      ? "Keep collar and jacket close in value."
      : s.contrastLevel === "Medium"
        ? "Use a mid-tone jacket with a lighter collar."
        : "Set a light collar against a dark jacket.";
  const diagnosis = [
    [
      "Undertone / " + s.undertone,
      "Undertone describes the balance of warm and cool hues. " + s.summary,
    ],
    [
      "Value / " + s.depthLevel,
      "Value measures lightness. Start with " +
        s.coreSwatches[5].name +
        " as a base and compare it with " +
        s.coreSwatches[0].name +
        " in daylight.",
    ],
    [
      "Chroma / " + s.chromaLevel,
      "Chroma describes color intensity. Compare a vivid shade with a greyed version. Look for the intensity that keeps your features in focus.",
    ],
    ["Olive / Asian calibration", s.oliveNote],
    ["Menswear / " + s.contrastLevel + " contrast", collar + " " + m.shirting],
  ];
  diagnosis.forEach(([a, b], i) => {
    text(a, 48, 190 + i * 115, 17, bold, accent);
    text(b, 48, 218 + i * 115, 13, regular, muted);
  });
  text(
    "A selfie test is a fast starting point, not a replacement for in-person draping.",
    48,
    754,
    11,
  );
  start("Complete 30-Color Swatch Atlas");
  s.fullPalette.forEach((c, i) => {
    const x = 48 + (i % 5) * 102,
      y = 160 + Math.floor(i / 5) * 102;
    box(x, y, 94, 46, c.hex);
    text(c.name, x, y + 61, 10, bold);
    text(c.hex, x, y + 74, 10, mono);
    text(c.category, x, y + 87, 9, regular, muted);
  });
  start("Colors to Avoid");
  s.avoidColors.forEach((c, i) => {
    const y = 148 + i * 50;
    box(48, y, 46, 36, c.hex);
    text(c.name + " / Try " + c.alternative, 108, y + 13, 13, bold);
    text(c.reason, 108, y + 31, 11, regular, muted);
  });
  text("Wardrobe Matrix", 48, 487, 23, bold);
  text("Womenswear & Beauty", 48, 524, 15, bold, accent);
  text([...w.wardrobe, w.metals, w.hair, w.makeup].join(" "), 48, 547);
  text("Menswear / Office & casual", 48, 628, 15, bold, accent);
  text([m.suiting, m.shirting, m.casual, m.accessories].join(" "), 48, 652);
  text(s.pairings.join("   /   "), 48, 750, 11, mono, accent);
  start("Pocket Shopping Card");
  box(100, 168, 400, 560, "#F5F5F5");
  text(s.name, 124, 214, 24, bold);
  text(
    s.undertone + " / " + s.depthLevel + " value / " + s.chromaLevel,
    124,
    243,
    12,
    mono,
    accent,
  );
  s.fullPalette.forEach((c, i) => {
    const x = 124 + (i % 5) * 72,
      y = 270 + Math.floor(i / 5) * 67;
    box(x, y, 64, 43, c.hex);
    text(c.hex, x, y + 56, 10, mono);
  });
  text(BRAND, 124, 705, 12, bold, accent);
  return pdf.save();
}
