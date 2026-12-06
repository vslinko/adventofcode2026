import assert from "node:assert";
import { run } from "../lib.mjs";

const config = {
  year: 2026,
  day: 6,

  // input: ``,

  testInput1: `7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`,
  expectedTestAnswer1: 6,

  // testInput2: ``,
  expectedTestAnswer2: "12,22",
};

function part1(input) {
  const graph = new Map();
  for (const line of input.trim().split("\n")) {
    const [left, right] = line.trim().split("-");
    const a = Number(left);
    if (!graph.has(a)) graph.set(a, new Set());
    for (const b of right.split(",").map(Number)) {
      if (!graph.has(b)) graph.set(b, new Set());
      graph.get(a).add(b);
      graph.get(b).add(a);
    }
  }

  const distances = new Map();
  const cornersIds = Array.from(graph)
    .filter(([_, conns]) => conns.size <= 2)
    .map(([id]) => id);

  for (const cornerId of cornersIds) {
    const queue = [[cornerId, 0]];
    const visited = new Set([cornerId]);
    while (queue.length) {
      const [id, distance] = queue.shift();
      if (!distances.has(id)) distances.set(id, new Set());
      distances.get(id).add(distance);
      for (const other of graph.get(id)) {
        if (!visited.has(other)) {
          queue.push([other, distance + 1]);
          visited.add(other);
        }
      }
    }
  }

  return Array.from(distances).sort((a, b) => {
    return a[1].size - b[1].size;
  })[0][0];
}

function part2(input) {
  const graph = new Map();
  for (const line of input.trim().split("\n")) {
    const [left, right] = line.trim().split("-");
    const a = Number(left);
    if (!graph.has(a)) graph.set(a, new Set());
    for (const b of right.split(",").map(Number)) {
      if (!graph.has(b)) graph.set(b, new Set());
      graph.get(a).add(b);
      graph.get(b).add(a);
    }
  }

  const targetCoords = new Map();
  targetCoords.set(1, { x: 47, y: 30 });
  targetCoords.set(2, { x: 29, y: 59 });
  targetCoords.set(3, { x: 56, y: 35 });
  let answerId = 2026;

  if (graph.size <= 10) {
    targetCoords.set(1, { x: 11, y: 20 });
    targetCoords.set(2, { x: 10, y: 22 });
    targetCoords.set(3, { x: 12, y: 20 });
    answerId = 7;
  }

  let coords = new Map();

  {
    const start = Array.from(graph).find(([_, others]) => others.size === 4)[0];
    coords.set(start, { x: 0, y: 0 });
    const visited = new Set();
    visited.add(key(0, 0));
    r(graph, coords, visited);
  }

  {
    const dx = targetCoords.get(1).x - coords.get(1).x;
    const dy = targetCoords.get(1).y - coords.get(1).y;
    for (const c of coords.values()) {
      c.x += dx;
      c.y += dy;
    }
  }

  for (let i = 0; i < 3; i++) {
    if (isMatches(coords, targetCoords)) {
      break;
    }
    coords = rotate90(coords);
  }

  return `${coords.get(answerId).x},${coords.get(answerId).y}`;
}

function key(x, y) {
  return y * 10000 + x;
}

const directions = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];

function r(graph, positions, visited) {
  if (positions.size === graph.size) {
    return true;
  }

  let next;
  let options;

  for (const id of graph.keys()) {
    if (positions.has(id)) {
      continue;
    }

    const placedNeighbors = Array.from(graph.get(id)).filter((n) =>
      positions.has(n),
    );

    if (placedNeighbors.length === 0) {
      continue;
    }

    const { x, y } = positions.get(placedNeighbors[0]);

    const variants = directions
      .map(([dx, dy]) => [x + dx, y + dy])
      .filter(([cx, cy]) => {
        if (visited.has(key(cx, cy))) {
          return false;
        }

        const isNearAllPlacedNeighbors = placedNeighbors.every((n) => {
          const { x, y } = positions.get(n);
          return Math.abs(cx - x) + Math.abs(cy - y) === 1;
        });

        return isNearAllPlacedNeighbors;
      });

    if (variants.length === 0) {
      return false;
    }

    if (!options || variants.length < options.length) {
      next = id;
      options = variants;
    }
  }

  for (const [x, y] of options) {
    positions.set(next, { x, y });
    visited.add(key(x, y));

    if (r(graph, positions, visited)) {
      return true;
    }

    positions.delete(next);
    visited.delete(key(x, y));
  }

  return false;
}

function rotate90(coordinates) {
  const center = coordinates.get(1);
  return new Map(
    Array.from(coordinates).map(([id, { x, y }]) => {
      const dx = x - center.x;
      const dy = y - center.y;

      return [id, { x: center.x - dy, y: center.y + dx }];
    }),
  );
}

function isMatches(coordinates, targetCoords) {
  return (
    coordinates.get(1).x === targetCoords.get(1).x &&
    coordinates.get(1).y === targetCoords.get(1).y &&
    coordinates.get(2).x === targetCoords.get(2).x &&
    coordinates.get(2).y === targetCoords.get(2).y &&
    coordinates.get(3).x === targetCoords.get(3).x &&
    coordinates.get(3).y === targetCoords.get(3).y
  );
}

await run(config, part1, part2);
