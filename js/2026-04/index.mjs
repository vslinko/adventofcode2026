import assert from "node:assert";
import { run } from "../lib.mjs";

const config = {
  year: 2026,
  day: 4,

  // input: ``,

  testInput1: `rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???`,
  expectedTestAnswer1: 16,

  testInput2: `rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r`,
  expectedTestAnswer2: 16,
};

function shortestPeriod(s) {
  outer: for (let p = 1; p <= s.length; p++) {
    const pattern = new Array(p);

    for (let i = 0; i < s.length; i++) {
      if (s[i] == "?") {
        continue;
      }

      let j = i % p;

      if (!pattern[j]) {
        pattern[j] = s[i];
      } else if (pattern[j] != s[i]) {
        continue outer;
      }
    }

    return p;
  }

  return s.length;
}

function part1(input) {
  const lines = input
    .trim()
    .split("\n")
    .map((line) => line.trim());

  let solution = 0;

  for (const line of lines) {
    solution += shortestPeriod(line);
  }

  return solution;
}

function part2(input) {
  const line = input
    .trim()
    .split("\n")
    .map((line) => line.trim())
    .join("");

  return shortestPeriod(line);
}

await run(config, part1, part2);
