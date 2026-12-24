// The dog did not touch the cushion. The cushion simply exploded.
// The fluff hat on his head? Coincidence. The sideways glance? Innocence.
//
// This program just delivers the pre-rendered evidence photo
// (entry.png, sitting beside this file) to the output directory.
// No rendering, no fonts, no dependencies — the retriever already
// did all the work, allegedly.

import {
  closeSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  openSync,
  readSync,
  statSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here: string = dirname(fileURLToPath(import.meta.url));
const sourcePng: string = join(here, "entry.png");
const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const destinationPng: string = join(outputDir, "entry.png");

function deliverTheEvidence(): void {
  if (!existsSync(sourcePng)) {
    throw new Error(`entry.png not found beside main.ts (looked in ${here})`);
  }

  // Verify the source really is a PNG before delivering it: every PNG
  // starts with the same 8-byte signature. Fail clearly instead of
  // copying a misnamed or truncated file to the output directory.
  const pngSignature: number[] = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const header: Buffer = Buffer.alloc(pngSignature.length);
  const fd: number = openSync(sourcePng, "r");
  try {
    const bytesRead: number = readSync(fd, header, 0, header.length, 0);
    const isPng: boolean =
      bytesRead === pngSignature.length &&
      pngSignature.every((byte: number, i: number) => header[i] === byte);
    if (!isPng) {
      throw new Error(`source is not a PNG (bad signature): ${sourcePng}`);
    }
  } finally {
    closeSync(fd);
  }

  mkdirSync(outputDir, { recursive: true });
  copyFileSync(sourcePng, destinationPng);

  const copiedBytes: number = statSync(destinationPng).size;
  if (copiedBytes <= 0) {
    throw new Error(`copied file is empty: ${destinationPng}`);
  }

  // One line, straight-faced, like a dog next to a destroyed sofa.
  console.log(`entry.png delivered: ${copiedBytes} bytes -> ${destinationPng}`);
}

try {
  deliverTheEvidence();
} catch (err) {
  const message: string = err instanceof Error ? err.message : String(err);
  console.error(`failed to deliver entry.png: ${message}`);
  process.exit(1);
}
