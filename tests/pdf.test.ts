import { it, expect } from "vitest";
import { PDFDocument } from "pdf-lib";
import { generateColorPassportPdf } from "../src/lib/pdf/report";
it.each(["warm-autumn", "deep-winter"])("exports %s", async (id) => {
  const bytes = await generateColorPassportPdf(id);
  expect(bytes).toBeInstanceOf(Uint8Array);
  expect(bytes.length).toBeGreaterThan(3000);
  expect(Buffer.from(bytes.slice(0, 5)).toString()).toBe("%PDF-");
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(5);
});
