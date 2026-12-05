import { run } from "../lib.mjs";

const config = {
  year: 2026,
  day: 5,

  // input: ``,

  testInput1: `[9] [*9] [/2] [1->9] [oct] [bksp]`,
  expectedTestAnswer1: 4268,

  // testInput2: ``,
  expectedTestAnswer2: 35332647,
};

function* combinations(arr, prefix = []) {
  if (prefix.length) yield prefix;
  if (prefix.length >= 3) return;

  for (const item of arr) {
    yield* combinations(arr, [...prefix, item]);
  }
}

function parseButtons(input) {
  return input
    .trim()
    .split(" ")
    .map((line) => line.trim().slice(1, -1))
    .map((s) => {
      if (s === "oct") {
        return function oct(ctx) {
          let n = Number(ctx.v.toString(8));
          if (n <= 9999) ctx.v = n;
        };
      }

      if (s === "bksp") {
        return function bksp(ctx) {
          ctx.v = Math.floor(ctx.v / 10);
        };
      }

      if (s[0] === "*") {
        return function mul(ctx) {
          let n = ctx.v * Number(s.slice(1));
          if (n <= 9999) ctx.v = n;
        };
      }

      if (s[0] === "/") {
        return function div(ctx) {
          ctx.v = Math.floor(ctx.v / Number(s.slice(1)));
        };
      }

      if (s.includes("->")) {
        return function replace(ctx) {
          const [from, to] = s.split("->");
          ctx.v = Number(String(ctx.v).replaceAll(from, to));
        };
      }

      return function append(ctx) {
        if (ctx.v >= 1000) return;
        if (ctx.v === 0) {
          ctx.v = Number(s);
        } else {
          ctx.v *= 10;
          ctx.v += Number(s);
        }
      };
    });
}

function part1(input) {
  const buttons = parseButtons(input);
  const ctx = { v: 0 };
  const results = new Set();
  for (let threeButtons of combinations(buttons)) {
    ctx.v = 0;
    for (const oneOfButton of threeButtons) {
      oneOfButton(ctx);
    }
    results.add(ctx.v);
  }

  return Array.from(results).reduce((a, b) => a + b);
}

function part2(input) {
  const buttons = parseButtons(input);
  const results = new Set();

  function r(ctx) {
    if (results.has(ctx.v)) return;
    results.add(ctx.v);

    const v = ctx.v;
    for (const button of buttons) {
      button(ctx);
      r(ctx);
      ctx.v = v;
    }
  }

  r({ v: 0 });

  return Array.from(results).reduce((a, b) => a + b);
}

await run(config, part1, part2);
