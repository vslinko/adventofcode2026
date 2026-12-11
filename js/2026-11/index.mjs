import assert from "node:assert";
import { run } from "../lib.mjs";

const config = {
  year: 2026,
  day: 11,

  // input: ``,

  testInput1: `acc = acc + 48 if acc < 460
acc = 1538 - acc
acc = 2109 - acc if acc > 1055
acc = acc + 513
acc = acc + -8 if acc > 1554
acc = 3937 - acc
acc = 4773 - acc if acc > 2385
acc = acc + 1 if acc > 2380
acc = 4765 - acc if acc < 2382
acc = acc + -1 if acc < 2384
acc = 4769 - acc if acc < 2385
acc = acc + -359`,
  expectedTestAnswer1: 3545,

  // testInput2: ``,
  expectedTestAnswer2: 40,
};

function calculate(programm, acc) {
  function ref(id) {
    return id === "acc" ? acc : id;
  }

  for (const op of programm) {
    if (op.cond) {
      const cv = {
        ">": (lv, rv) => lv > rv,
        "<": (lv, rv) => lv < rv,
      }[op.cond.type](ref(op.cond.left), ref(op.cond.right));
      if (!cv) continue;
    }

    acc = {
      "-": (lv, rv) => lv - rv,
      "+": (lv, rv) => lv + rv,
    }[op.type](ref(op.left), ref(op.right));
  }

  return acc;
}

function parseLines(input) {
  let programm = [];

  for (const line of input.trim().split("\n")) {
    const [left, right] = line.trim().split(" = ", 2);
    assert(left === "acc");
    const [action, condition] = right.split(" if ", 2);
    const [l, op, r] = action.split(" ", 3);
    assert(l === "acc" || r === "acc");

    const operation = {
      type: op,
      left: l === "acc" ? l : Number(l),
      right: r === "acc" ? r : Number(r),
      cond: null,
    };

    if (condition) {
      const [l, c, r] = condition.split(" ", 3);
      assert(l === "acc");
      assert(r !== "acc");

      operation.cond = {
        type: c,
        left: l === "acc" ? l : Number(l),
        right: r === "acc" ? r : Number(r),
      };
    }

    programm.push(operation);
  }

  return programm;
}

function part1(input) {
  const programm = parseLines(input);

  return calculate(programm, 2026);
}

function part2(input) {
  const programm = parseLines(input);
  programm.reverse();

  let ranges = [[2026, 2026]];

  for (const op of programm) {
    const nextRanges = [];

    function add(lo, hi) {
      if (lo > hi) return;
      nextRanges.push([lo, hi]);
    }

    const prevAcc = {
      "+": (acc) => {
        assert(op.left === "acc");
        return acc - op.right;
      },
      "-": (acc) => {
        if (op.left === "acc") {
          return acc + op.right;
        } else {
          return op.left - acc;
        }
      },
    }[op.type];

    for (const [left, right] of ranges) {
      const a = prevAcc(left);
      const b = prevAcc(right);
      const prevLeft = Math.min(a, b);
      const prevRight = Math.max(a, b);

      if (op.cond) {
        ({
          ">": () => {
            add(left, Math.min(right, op.cond.right));
            add(Math.max(prevLeft, op.cond.right + 1), prevRight);
          },
          "<": () => {
            add(Math.max(left, op.cond.right), right);
            add(prevLeft, Math.min(prevRight, op.cond.right - 1));
          },
        })[op.cond.type]();
      } else {
        add(prevLeft, prevRight);
      }
    }

    nextRanges.sort((a, b) => a[0] - b[0]);
    ranges = nextRanges.reduce((ranges, range) => {
      const prevRange = ranges[ranges.length - 1];

      if (prevRange && range[0] <= prevRange[1] + 1) {
        prevRange[1] = Math.max(prevRange[1], range[1]);
      } else {
        ranges.push(range);
      }

      return ranges;
    }, []);
  }

  return ranges.reduce((result, [left, right]) => {
    return result + right - left + 1;
  }, 0);
}

await run(config, part1, part2);
