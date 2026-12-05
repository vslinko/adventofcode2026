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

  let maxY = lines.length;
  let maxX = lines[0].length;

  const dots = [];
  function hasDot(x, y) {
    if (x < 0 || y < 0 || x >= maxX || y >= maxY) return false;
    return lines[y][x] === "#";
  }

  for (let y = 0; y < maxY; y++) {
    for (let x = 0; x < maxX; x++) {
      if (hasDot(x, y)) {
        dots.push({ x, y });
      }
    }
  }

  let solution = 0;

  for (const leftTop of dots) {
    const rightTopCandidates = dots.filter(
      (d) => d.x > leftTop.x && d.y >= leftTop.y,
    );
    for (const rightTop of rightTopCandidates) {
      const dx = rightTop.x - leftTop.x;
      const dy = rightTop.y - leftTop.y;
      const rightBottom = {
        x: rightTop.x - dy,
        y: rightTop.y + dx,
      };
      if (!hasDot(rightBottom.x, rightBottom.y)) {
        continue;
      }
      const leftBottom = {
        x: rightBottom.x - dx,
        y: rightBottom.y - dy,
      };
      if (!hasDot(leftBottom.x, leftBottom.y)) {
        continue;
      }
      solution++;
    }
  }

  return solution;
}

await run(config, part1, part2);
