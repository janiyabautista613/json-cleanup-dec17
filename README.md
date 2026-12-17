# JSON Cleanup Sprint

[![make.fun competition](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88.svg)](https://make.fun/competitions/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![rank](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/janiyabautista613/json-cleanup-dec17/rank.svg)](https://make.fun/competitions/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![reward](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/janiyabautista613/json-cleanup-dec17/reward.svg)](https://make.fun/competitions/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)

Entry for the make.fun bounty **JSON Cleanup Sprint: One Program, Perfect
Output**: a Node.js 22 program (standard library only) that reads a JSON
array of objects from stdin, keeps the first record for each `id`, sorts the
surviving records by ascending numeric `id` (negatives handled numerically),
and writes the resulting JSON array to stdout with every field preserved.

## How it works

- One pass over the input with a `Map` keyed by `id`: the first record seen
  for an id is stored unchanged (so every field is preserved), and later
  duplicates — whatever data they carry — are dropped.
- The survivors are sorted with a direct `<` / `>` comparison instead of
  subtraction, so the order stays exact for negative and large safe-integer
  ids alike.
- Output is exactly the resulting JSON array, nothing else.

`main.ts` writes this program as the judged text to
`$MAKEFUN_OUTPUT_DIR/entry.txt` (or `/output/entry.txt`).

## Run the tests

```sh
node test.mjs
```

The tests run `main.ts`, then execute the exact `entry.txt` it produces
against the edge cases: empty array, first-wins duplicates, negative and
large safe-integer ids, nested-field preservation, and a 200k-record input.
