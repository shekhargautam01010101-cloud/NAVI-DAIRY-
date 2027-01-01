import test from "node:test";
import assert from "node:assert/strict";
import { validImageUpload } from "./image.js";

test("upload validation checks both image content and declared image type", () => {
  const jpegHeader = Buffer.from([0xff, 0xd8, 0xff, 0x00]);
  const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const webpHeader = Buffer.from("RIFF0000WEBP", "ascii");
  assert.equal(validImageUpload(jpegHeader, "image/jpeg"), true);
  assert.equal(validImageUpload(pngHeader, "image/png"), true);
  assert.equal(validImageUpload(webpHeader, "image/webp"), true);
  assert.equal(validImageUpload(jpegHeader, "image/png"), false);
  assert.equal(validImageUpload(Buffer.from("<svg/>"), "image/png"), false);
});
