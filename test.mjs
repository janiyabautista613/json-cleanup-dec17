// Tests the exact artifact: runs main.ts, takes the entry.txt it writes,
// and runs that text as a Node program against the spec's edge cases.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";

const dir = mkdtempSync(join(tmpdir(), "json-cleanup-"));
execFileSync(process.execPath, ["main.ts"], {
  env: { ...process.env, MAKEFUN_OUTPUT_DIR: dir },
});
const entry = readFileSync(join(dir, "entry.txt"), "utf8");
assert.ok(entry.length >= 1 && entry.length <= 1000, `gate: ${entry.length} chars`);
assert.ok(entry.trim().length > 0, "gate: not only whitespace");

const solution = join(dir, "solution.mjs");
writeFileSync(solution, entry);
const run = (input) =>
  execFileSync(process.execPath, [solution], {
    input,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });

const cases = [
  // Empty array stays empty.
  ["[]", "[]"],
  // Basic sort, fields preserved.
  [
    '[{"id":2,"name":"b"},{"id":1,"name":"a"}]',
    '[{"id":1,"name":"a"},{"id":2,"name":"b"}]',
  ],
  // First record per id wins; later duplicate with different data drops.
  [
    '[{"id":1,"v":"first"},{"id":1,"v":"second"},{"id":0,"v":"zero"}]',
    '[{"id":0,"v":"zero"},{"id":1,"v":"first"}]',
  ],
  // Negatives sort numerically, not as strings ("-2" < "-10" as text).
  [
    '[{"id":-2},{"id":-10},{"id":0},{"id":3}]',
    '[{"id":-10},{"id":-2},{"id":0},{"id":3}]',
  ],
  // Large safe integers sort numerically and exactly.
  [
    '[{"id":9007199254740991},{"id":-9007199254740991},{"id":9007199254740990}]',
    '[{"id":-9007199254740991},{"id":9007199254740990},{"id":9007199254740991}]',
  ],
  // Every field preserved: nested objects, arrays, null, booleans, order.
  [
    '[{"id":5,"a":{"b":[1,2]},"c":null,"d":true},{"id":4,"e":"x"}]',
    '[{"id":4,"e":"x"},{"id":5,"a":{"b":[1,2]},"c":null,"d":true}]',
  ],
  // Single record, unicode and escapes round-trip.
  ['[{"id":7,"s":"héllo \\"q\\""}]', '[{"id":7,"s":"héllo \\"q\\""}]'],
  // Pretty-printed input with surrounding whitespace.
  ['\n  [ { "id" : 2 }, { "id" : 1 } ]\n', '[{"id":1},{"id":2}]'],
  // All duplicates collapse to the first.
  ['[{"id":3,"v":1},{"id":3,"v":2},{"id":3,"v":3}]', '[{"id":3,"v":1}]'],
];

for (const [input, expected] of cases) {
  assert.equal(run(input), expected, `input: ${input}`);
}

// The same text also runs as CommonJS (no imports, no top-level await).
const cjs = join(dir, "solution.cjs");
writeFileSync(cjs, entry);
assert.equal(
  execFileSync(process.execPath, [cjs], {
    input: '[{"id":2},{"id":-1},{"id":2,"v":"dup"}]',
    encoding: "utf8",
  }),
  '[{"id":-1},{"id":2}]',
);

// Large input: 50k records, reversed ids with duplicates; check order,
// first-wins, and that it stays fast (one Map pass + one sort).
const big = [];
for (let id = 50000; id >= -50000; id--) big.push({ id, v: "first" });
for (let id = -50000; id <= 50000; id++) big.push({ id, v: "dup" });
const started = Date.now();
const out = JSON.parse(run(JSON.stringify(big)));
const elapsed = Date.now() - started;
assert.equal(out.length, 100001);
assert.equal(out[0].id, -50000);
assert.equal(out.at(-1).id, 50000);
assert.ok(out.every((r, i) => r.id === i - 50000 && r.v === "first"));
assert.ok(elapsed < 5000, `large input took ${elapsed}ms`);

console.log(
  `ok: ${cases.length} cases + 200k-record case (${elapsed}ms), entry ${entry.length} chars`,
);
