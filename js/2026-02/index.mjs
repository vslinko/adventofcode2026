import assert from "node:assert";
import { run } from "../lib.mjs";

const config = {
  year: 2026,
  day: 2,

  // input: ``,

  testInput1: `obbvb`,
  expectedTestAnswer1: 16,

  testInput2: `roygbvroygbvroygbv`,
  expectedTestAnswer2: 103,
};

function part1(input) {
  assert(input.length > 0);
  return calculateDistance(input.trim());
}

function part2(input) {
  assert(input.length > 0);
  let arrange = 'rvbgyo';
  input = input
    .split("")
    .sort((a, b) => arrange.indexOf(a) - arrange.indexOf(b))
    .join("");
  return calculateDistance(input);
}

function calculateDistance(input) {
  let pattern = "roygbv";
  let programmPos = 0;
  let patternPos = 0;
  let steps = 0;

  while (programmPos < input.length) {
    let nextPatternPos = pattern.indexOf(input[programmPos]);
    if (nextPatternPos > patternPos) {
      steps += nextPatternPos - patternPos;
    } else if (nextPatternPos < patternPos) {
      steps += pattern.length - patternPos + nextPatternPos;
    } else {
      steps += pattern.length;
    }
    patternPos = nextPatternPos;
    programmPos++;
  }

  return steps;
}

await run(config, part1, part2);
