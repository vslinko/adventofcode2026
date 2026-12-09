import assert from "node:assert";
import { run } from "../lib.mjs";

const config = {
  year: 2026,
  day: 9,

  // input: ``,

  testInput1: `..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........`,
  expectedTestAnswer1: 1853455,

  testInput2: `F-7#F7
L.....
F..JF.
L..7..
F.....
L-J#LJ`,
  expectedTestAnswer2: 662985,
};

const data = {
  "|": {
    connect: {
      top: true,
      right: false,
      bottom: true,
      left: false,
    },
    cost: 2,
  },
  "-": {
    connect: {
      top: false,
      right: true,
      bottom: false,
      left: true,
    },
    cost: 3,
  },
  F: {
    connect: {
      top: false,
      right: true,
      bottom: true,
      left: false,
    },
    cost: 5,
  },
  7: {
    connect: {
      top: false,
      right: false,
      bottom: true,
      left: true,
    },
    cost: 7,
  },
  L: {
    connect: {
      top: true,
      right: true,
      bottom: false,
      left: false,
    },
    cost: 11,
  },
  J: {
    connect: {
      top: true,
      right: false,
      bottom: false,
      left: true,
    },
    cost: 13,
  },
  "#": {
    connect: {
      top: false,
      right: false,
      bottom: false,
      left: false,
    },
    cost: 0,
  },
};
const dirs = [
  { dx: 0, dy: -1, side: "top", opposite: "bottom" },
  { dx: 1, dy: 0, side: "right", opposite: "left" },
  { dx: 0, dy: 1, side: "bottom", opposite: "top" },
  { dx: -1, dy: 0, side: "left", opposite: "right" },
];

function part1(input) {
  const lines = input
    .trim()
    .split("\n")
    .map((line) => line.trim().split(""));

  assert(lines.length > 0);

  const widht = lines[0].length;
  const height = lines.length;

  const possibleVariants = {};
  for (let y = 0; y < height; y++) {
    possibleVariants[y] = {};
    for (let x = 0; x < widht; x++) {
      possibleVariants[y][x] = null;
      if (lines[y][x] === ".") {
        possibleVariants[y][x] = new Set(["|", "-", "F", "7", "L", "J"]);
      }
    }
  }

  function removeNextTo(x, y, dx, dy, thisCorner, otherCorner) {
    const thisConnect = data[lines[y][x]].connect;
    const otherVariants = possibleVariants[y + dy]?.[x + dx];
    if (!otherVariants) return;

    const thisWantsConnect = thisConnect[thisCorner];

    for (const otherVariant of otherVariants) {
      const otherConnect = data[otherVariant].connect;
      const otherWantsConnect = otherConnect[otherCorner];
      if (
        (otherWantsConnect && !thisWantsConnect) ||
        (!otherWantsConnect && thisWantsConnect)
      ) {
        otherVariants.delete(otherVariant);
      }
    }
  }

  function removeAround(x, y) {
    removeNextTo(x, y, 0, -1, "top", "bottom");
    removeNextTo(x, y, +1, 0, "right", "left");
    removeNextTo(x, y, 0, +1, "bottom", "top");
    removeNextTo(x, y, -1, 0, "left", "right");
  }

  // first cleanup
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < widht; x++) {
      if (lines[y][x] === ".") {
        if (y === 0) {
          possibleVariants[y][x].delete("|");
          possibleVariants[y][x].delete("L");
          possibleVariants[y][x].delete("J");
        } else if (y === height - 1) {
          possibleVariants[y][x].delete("|");
          possibleVariants[y][x].delete("F");
          possibleVariants[y][x].delete("7");
        }
        if (x === 0) {
          possibleVariants[y][x].delete("-");
          possibleVariants[y][x].delete("7");
          possibleVariants[y][x].delete("J");
        } else if (x === widht - 1) {
          possibleVariants[y][x].delete("-");
          possibleVariants[y][x].delete("F");
          possibleVariants[y][x].delete("L");
        }
      } else {
        removeAround(x, y);
      }
    }
  }

  let changed;
  do {
    changed = false;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < widht; x++) {
        if (lines[y][x] === "." && possibleVariants[y][x].size === 1) {
          lines[y][x] = Array.from(possibleVariants[y][x])[0];
          possibleVariants[y][x] = null;
          removeAround(x, y);
          changed = true;
        }
      }
    }
  } while (changed);

  let solution = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < widht; x++) {
      if (data[lines[y][x]] && data[lines[y][x]].cost) {
        const positionFactor = 1 + y + x * 1000;
        solution += positionFactor * data[lines[y][x]].cost;
      }
    }
  }

  return solution;
}

function part2(input) {
  const lines = input
    .trim()
    .split("\n")
    .map((line) => line.trim().split(""));

  assert(lines.length > 0);

  const width = lines[0].length;
  const height = lines.length;

  const allTiles = ["|", "-", "F", "7", "L", "J"];
  const possibleVariants = [];
  let targetLength = 0;
  for (let y = 0; y < height; y++) {
    possibleVariants[y] = [];
    for (let x = 0; x < width; x++) {
      const tile = lines[y][x];
      possibleVariants[y][x] = tile === "." ? allTiles : [tile];
      if (tile !== "#") {
        targetLength++;
      }
    }
  }

  let retry;
  do {
    retry = false;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        for (const { dx, dy, side, opposite } of dirs) {
          const variants = possibleVariants[y + dy]?.[x + dx];
          if (
            variants &&
            variants.some(
              (variant) =>
                data[variant].connect[opposite] !==
                data[variants[0]].connect[opposite],
            )
          ) {
            continue;
          }
          const connects = variants
            ? data[variants[0]].connect[opposite]
            : false;
          const nextVariants = possibleVariants[y][x].filter(
            (tile) => data[tile].connect[side] === connects,
          );
          if (nextVariants.length !== possibleVariants[y][x].length) {
            possibleVariants[y][x] = nextVariants;
            retry = true;
          }
        }
      }
    }

    const links = possibleVariants.map((row) =>
      row.map((variants) =>
        dirs.filter(({ side }) =>
          variants.every((tile) => data[tile].connect[side]),
        ),
      ),
    );

    const visited = new Set();

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (links[y][x].length !== 1 || visited.has(y * width + x)) {
          continue;
        }

        const end = { x, y };
        let prev;
        while (!visited.has(end.y * width + end.x)) {
          visited.add(end.y * width + end.x);
          const next = links[end.y][end.x].find(({ side }) => side !== prev);
          if (!next) break;
          end.x += next.dx;
          end.y += next.dy;
          prev = next.opposite;
        }

        const closingDirection = dirs.find(
          ({ dx, dy }) => x + dx === end.x && y + dy === end.y,
        );
        if (!closingDirection) {
          continue;
        }
        const nextVariants = possibleVariants[y][x].filter(
          (tile) => !data[tile].connect[closingDirection.side],
        );
        if (nextVariants.length !== possibleVariants[y][x].length) {
          possibleVariants[y][x] = nextVariants;
          retry = true;
        }
      }
    }
  } while (retry);

  let solution = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const positionFactor = 1 + y + x * 1000;
      solution += positionFactor * data[possibleVariants[y][x][0]].cost;
    }
  }

  return solution;
}

await run(config, part1, part2);
