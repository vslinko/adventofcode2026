import assert from "node:assert";
import { run } from "../lib.mjs";

const config = {
  year: 2026,
  day: 3,

  // input: ``,

  testInput1: `#..#
.##.
.##.
#..#`,
  expectedTestAnswer1: 2,

  testInput2: `..#....
....#..
.#....#
...#...
#....#.
..#....
....#..`,
  expectedTestAnswer2: 6,
};

function part1(input) {
  const lines = input
    .trim()
    .split("\n")
    .map((line) => line.trim());

  assert(lines.length > 0);

  let solution = 0;

  let maxX = lines[0].length;
  let maxY = lines.length;

  for (let top = 0; top < maxY - 1; top++) {
    for (let left = 0; left < maxX - 1; left++) {
      if (lines[top][left] != "#") {
        continue;
      }
      for (let size = 1; size < Math.min(maxX - left, maxY - top); size++) {
        const tr = lines[top][left + size];
        const bl = lines[top + size][left];
        const br = lines[top + size][left + size];

        if (tr == "#" && bl == "#" && br == "#") {
          solution++;
        }
      }
    }
  }

  return solution;
}

function part2(input) {
  const lines = input
    .trim()
    .split("\n")
    .map((line) => line.trim());

  assert(lines.length > 0);

  let solution = 0;

  return solution;
}

await run(config, part1, part2);
