import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

const ENTRY =
  "Twelve yoghurts and nothing else. Bold choice. I have seen your fridge, and it is just these, judging you back.";
const OUTPUT_PATH = "/output/entry.txt";
const MAX_CHARS = 200;

function fail(check: string, message: string): never {
  throw new Error(`[${check}] ${message}`);
}

async function main(): Promise<void> {
  const dir = path.dirname(OUTPUT_PATH);
  const tmpPath = path.join(dir, `.entry-${process.pid}.tmp`);
  await writeFile(tmpPath, ENTRY, "utf8");
  await rename(tmpPath, OUTPUT_PATH);

  const back = await readFile(OUTPUT_PATH, "utf8");
  if (back !== ENTRY) {
    fail("byte-equality", "read-back content differs from the entry line");
  }
  if (back.length < 1 || back.length > MAX_CHARS) {
    fail("length", `entry is ${back.length} characters, expected 1-${MAX_CHARS}`);
  }
  if (back.includes("\n")) {
    fail("single-line", "entry contains a newline");
  }
  if (back.endsWith("\n")) {
    fail("trailing-newline", "entry ends with a trailing newline");
  }
  if ([...back].some((ch) => ch < " ")) {
    fail("control-character", "entry contains a control character below U+0020");
  }
  if (back.trim().length === 0) {
    fail("non-whitespace", "entry is only whitespace");
  }
}

await main();
