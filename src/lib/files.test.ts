import assert from "node:assert/strict";
import { test } from "node:test";
import { fileType, safeName } from "./files";

test("the type comes from the contents, and web pages are refused", () => {
  const bytes = (s: string) => new TextEncoder().encode(s);
  assert.equal(fileType("a.jpg", new Uint8Array([0xff, 0xd8, 0xff, 0])), "image/jpeg");
  assert.equal(fileType("plan.pdf", bytes("%PDF-1.7")), "application/pdf");
  assert.equal(fileType("route.gpx", bytes("<gpx/>")), "text/plain");
  assert.equal(fileType("page.html", bytes("<script>")), null);
  assert.equal(fileType("fake.jpg", bytes("<svg/>")), null);
  assert.equal(safeName('..\\"evil<>.txt'), ".._evil_.txt");
});
