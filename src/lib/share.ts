import { BRAND } from "./brand";
import type { Season } from "./color-seasons";
import { track } from "./telemetry";
export async function downloadCard(s: Season) {
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d")!;
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => style.getPropertyValue("--" + name).trim();
  const ink = token("ink-primary"),
    muted = token("ink-muted"),
    accent = token("accent-primary");
  function box(x: number, y: number, w: number, h: number, color: string) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function line(
    value: string,
    x: number,
    y: number,
    size = 24,
    color = ink,
    mono = false,
    width = 700,
  ) {
    ctx.fillStyle = color;
    ctx.font =
      (mono ? "400 " : "600 ") +
      size +
      "px " +
      token(mono ? "font-dm-mono" : "font-dm-sans");
    ctx.fillText(value, x, y, width);
  }
  box(0, 0, 1080, 1920, token("bg-canvas"));
  box(140, 164, 800, 1320, token("bg-surface"));
  s.coreSwatches.forEach((c, i) =>
    box(
      140 + Math.round((i * 800) / 6),
      164,
      Math.round(((i + 1) * 800) / 6) - Math.round((i * 800) / 6),
      12,
      c.hex,
    ),
  );
  line(BRAND.toUpperCase(), 190, 260, 23, accent, true);
  line(s.passportId, 760, 260, 23, accent, true);
  line(s.name, 188, 375, 91);
  ["Undertone", "Value", "Chroma"].forEach((v, i) => {
    const x = 190 + i * 240;
    line(v.toUpperCase(), x, 457, 21, muted, true);
    line(
      [s.undertone, s.depthLevel, s.chromaLevel][i],
      x,
      500,
      30,
      ink,
      false,
      220,
    );
  });
  s.coreSwatches.forEach((c, i) => {
    const x = 190 + (i % 3) * 240,
      y = 556 + Math.floor(i / 3) * 240;
    box(x, y, 220, 126, c.hex);
    line(c.name, x, y + 163, 28);
    line(c.hex + " / " + c.role, x, y + 199, 19, muted, true, 220);
  });
  line("COLORS TO AVOID", 190, 1070, 21, accent, true);
  s.avoidColors.slice(0, 3).forEach((c, i) => {
    const x = 190 + i * 240;
    box(x, 1100, 48, 48, c.hex);
    line(c.name, x + 62, 1134, 24, ink, false, 158);
  });
  line("PAIRINGS", 190, 1224, 21, accent, true);
  line(s.pairings.join("   /   "), 190, 1275, 26);
  box(190, 1342, 700, 1, token("border-hairline"));
  line("Full 30-color PDF report available", 190, 1418, 20, muted);
  ctx.textAlign = "right";
  line(BRAND, 890, 1418, 22, accent);
  const link = document.createElement("a");
  link.download = "tonefolio-color-passport-" + s.id + "-9x16.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
  track("share_card_download", { season: s.id });
}

export async function copyTextWithFallback(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Browser permissions may still allow copying a selection.
  }
  if (typeof document === "undefined") return false;
  const field = document.createElement("textarea");
  const previous = document.activeElement;
  try {
    field.value = text;
    field.readOnly = true;
    field.style.cssText = "position:fixed;top:0;opacity:0";
    document.body.appendChild(field);
    field.select();
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    if (typeof HTMLElement !== "undefined" && previous instanceof HTMLElement)
      previous.focus({ preventScroll: true });
  }
}
