import assert from "node:assert";
import { run } from "../lib.mjs";

const config = {
  year: 2026,
  day: 8,

  // input: ``,

  testInput1: `Seed: abcde
Password start: 60
Password length: 8`,
  expectedTestAnswer1: "dceacbed",

  // testInput2: ``,
  expectedTestAnswer2: "edebcaac",
};

function parseInput(input) {
  const lines = input.trim().split("\n");

  assert(lines.length === 3);

  return {
    seed: lines[0].split(": ")[1],
    passwordStart: Number(lines[1].split(": ")[1]) - 1,
    passwordLength: Number(lines[2].split(": ")[1]),
  };
}

function seedIndex(index, seedLength) {
  while (index >= seedLength) {
    const offset = index - seedLength;
    const blockIndex = Math.floor((Math.sqrt(8 * offset + 1) - 1) / 2);
    const positionInBlock = offset - (blockIndex * (blockIndex + 1)) / 2;
    index = 2 * blockIndex - positionInBlock;
  }

  return index;
}

function solve({ seed, passwordStart, passwordLength }) {
  const password = new Array(passwordLength);

  for (let i = 0; i < passwordLength; i++) {
    password[i] = seed[seedIndex(i + passwordStart, seed.length)];
  }

  return password.join("");
}

function part1(input) {
  const { seed, passwordStart, passwordLength } = parseInput(input);

  return solve({ seed, passwordStart, passwordLength });
}

function part2(input) {
  const { seed, passwordStart, passwordLength } = parseInput(input);

  return solve({
    seed,
    passwordStart: passwordStart + 100000000000000,
    passwordLength,
  });
}

await run(config, part1, part2);
