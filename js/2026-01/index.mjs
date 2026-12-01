import assert from "node:assert";
import { run } from "../lib.mjs";

const config = {
  year: 2026,
  day: 1,

  // input: ``,

  testInput1: `57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76`,
  expectedTestAnswer1: 186276,

  // testInput2: ``,
  expectedTestAnswer2: 193050,
};

function part1(input) {
  const lines = input
    .trim()
    .split("\n")
    .map((line) => Number(line.trim()));

  assert(lines.length > 0);

  const map = new Map();

  for (let n of lines) {
    map.set(n, (map.get(n) || 0) + 1);
  }

  const r = Array.from(map.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .reduce((acc, n) => acc * n[0], 1);

  return r;
}

function part2(input) {
  const lines = input
    .trim()
    .split("\n")
    .map((line) => Number(line.trim()));

  assert(lines.length > 0);

  const map = new Map();

  for (let n of lines) {
    map.set(n, (map.get(n) || 0) + 1);
  }

  const r = Array.from(map.entries())
    .sort((a, b) => a[1] - b[1])
    .slice(0, 3)
    .reduce((acc, n) => acc * n[0], 1);

  return r;
}

await run(config, part1, part2);
