import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The judged text: a self-contained Node.js 22 program (standard library
// only) that reads a JSON array from stdin, keeps the first record for
// each id, sorts by ascending numeric id, and writes the result to
// stdout with every field preserved. Kept under the 1,000-character gate.
const entry = `// Keep the first record per id, sort by ascending id, and
// preserve every field by storing records unchanged.
function clean(records) {
  // One pass: the first record for an id wins; later
  // duplicates, whatever data they carry, are dropped.
  const firstById = new Map();
  for (const record of records) {
    if (!firstById.has(record.id)) firstById.set(record.id, record);
  }
  // Direct comparison, not subtraction, stays exact for
  // negative and large safe-integer ids alike.
  return [...firstById.values()].sort((a, b) =>
    a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
  );
}

// Read stdin as UTF-8 (setEncoding keeps multi-byte
// characters intact across chunks); write only the result.
process.stdin.setEncoding("utf8");
const chunks = [];
process.stdin.on("data", (chunk) => chunks.push(chunk));
process.stdin.on("end", () => {
  const records = JSON.parse(chunks.join(""));
  process.stdout.write(JSON.stringify(clean(records)));
});
`;

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), entry, "utf8");
