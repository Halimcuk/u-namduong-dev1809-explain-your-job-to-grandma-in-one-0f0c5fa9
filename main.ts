import { accessSync, constants, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Fourteen Polite Ways to Boil an Egg.
// One sentence, at most 25 words, explaining a modern job to grandma:
// a prompt engineer rephrasing questions to an AI until it behaves.
// The gate: /output/entry.txt must be UTF-8 text of 1 to 200 characters.
const line =
  "Grandma, I'm a prompt engineer: I ask a computer parrot 14 polite ways to boil an egg, and it still answers in French.";

const words = line.trim().split(/\s+/).filter(Boolean);
if (line.trim().length === 0 || line.length < 1 || line.length > 200) {
  throw new Error(`entry.txt must be 1-200 characters, got ${line.length}`);
}
if (words.length > 25) {
  throw new Error(`entry must be at most 25 words, got ${words.length}`);
}
const sentenceEndings = line.match(/[.!?]+(?=\s|$)/g) ?? [];
if (sentenceEndings.length !== 1 || !line.endsWith(".")) {
  throw new Error("entry must be a single sentence ending with a full stop");
}

function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv) return fromEnv;
  if (existsSync("/output")) {
    try {
      accessSync("/output", constants.W_OK);
      return "/output";
    } catch {
      // /output exists but is not writable here; use a local folder.
    }
  }
  return join(dirname(fileURLToPath(import.meta.url)), "output");
}

const outDir = resolveOutputDir();
// Only ever create/write inside the output directory; never remove it,
// the grader owns it and may mount it read-only around our file.
mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.txt");
writeFileSync(target, line + "\n", "utf8");
console.log(`wrote ${line.length} characters, ${words.length} words to ${target}`);
