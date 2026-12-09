import fs from "node:fs";
import path from "node:path";

const ENTRY_LINE =
  "Grep the failing path for empty catch blocks before you blame data or upstream; swallowed errors masquerade as flakes and bad inputs.";

const ENTRY_FILENAME = "entry.txt";
const DEFAULT_OUTPUT_DIR = "/output";

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? DEFAULT_OUTPUT_DIR;
const entryPath = path.join(outputDir, ENTRY_FILENAME);

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(entryPath, ENTRY_LINE, { encoding: "utf8" });