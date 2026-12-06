// news-image-20261206 — entry image publisher.
//
// The front page itself is poster.html; entry.png is the pre-rendered
// 1024x1024 capture of that page. This program's only job is to place an
// exact copy of entry.png into the grader's output folder, so every run
// produces byte-identical output: no clock, no randomness, no network.
//
// Run:  node main.ts
// Reads:  ./entry.png            (next to this file)
// Writes: $MAKEFUN_OUTPUT_DIR/entry.png   (falls back to /output/entry.png)

import { copyFile, mkdir, readFile, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const bundledImage = join(repoRoot, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const outImage = join(outDir, "entry.png");

async function publishEntryImage() {
  const payload = await readFile(bundledImage);
  const fingerprint = createHash("sha256").update(payload).digest("hex");
  await mkdir(outDir, { recursive: true });
  await copyFile(bundledImage, outImage);
  const written = await stat(outImage);
  if (written.size !== payload.length) {
    throw new Error(`size mismatch: copied ${written.size} bytes, expected ${payload.length}`);
  }
  // Read the copy back and confirm it is byte-identical to the source.
  const checkBack = await readFile(outImage);
  const checkDigest = createHash("sha256").update(checkBack).digest("hex");
  if (checkDigest !== fingerprint) {
    throw new Error(`sha256 mismatch after copy: ${checkDigest} != ${fingerprint}`);
  }
  console.log(`entry.png: ${payload.length} bytes, sha256 ${fingerprint}`);
  console.log(`wrote ${outImage} (${written.size} bytes, verified identical)`);
}

publishEntryImage().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
