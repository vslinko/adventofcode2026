import assert from "node:assert";
import { run } from "../lib.mjs";

const config = {
  year: 2026,
  day: 10,

  // input: ``,

  testInput1: `###################
#@#...#@....#@....#
#.#.#.#.###.#.#####
#...#.#.#.#.#.#...#
#.#####.#.#.#.#.#.#
#....S#...#S#...#S#
###################

#########################
#@..#.#@....#@..#.#@....#
#.###.#.#####.#.#.#####.#
#.....#.#...#.#.#.#.#...#
#####.#.#.###.###.#.#.###
#....S#....S#....S#....S#
#########################

#########################
#@..#...#@....#.#@......#
#.#.#.#.#.#####.#.#.#####
#.#...#.#.#.....#.#.....#
#.#######.#.###.#.#####.#
#...#...#.#...#.#.#...#.#
#.#.#.###.###.#.#.###.#.#
#.#....S#.....#S#...#..S#
#########################`,
  expectedTestAnswer1: 48384,

  // testInput2: ``,
  expectedTestAnswer2: 11424,
};

class BinaryHeap {
  #heap;

  constructor() {
    this.#heap = [];
  }

  // Private Element class
  static #Element = class {
    constructor(element, priority) {
      this.element = element;
      this.priority = priority;
    }
  };

  keepBest(n) {
    this.#heap.sort((a, b) => a.priority - b.priority);
    this.#heap.splice(n);
  }

  // Private helper methods
  #getParentIndex(index) {
    return Math.floor((index - 1) / 2);
  }

  #getLeftChildIndex(index) {
    return 2 * index + 1;
  }

  #getRightChildIndex(index) {
    return 2 * index + 2;
  }

  #swap(index1, index2) {
    const temp = this.#heap[index1];
    this.#heap[index1] = this.#heap[index2];
    this.#heap[index2] = temp;
  }

  #bubbleUp(index) {
    while (index > 0) {
      const parentIndex = this.#getParentIndex(index);

      if (this.#heap[parentIndex].priority >= this.#heap[index].priority) {
        break;
      }

      this.#swap(index, parentIndex);
      index = parentIndex;
    }
  }

  #bubbleDown(index) {
    while (true) {
      let maxIndex = index;
      const leftChild = this.#getLeftChildIndex(index);
      const rightChild = this.#getRightChildIndex(index);

      if (
        leftChild < this.#heap.length &&
        this.#heap[leftChild].priority > this.#heap[maxIndex].priority
      ) {
        maxIndex = leftChild;
      }

      if (
        rightChild < this.#heap.length &&
        this.#heap[rightChild].priority > this.#heap[maxIndex].priority
      ) {
        maxIndex = rightChild;
      }

      if (maxIndex === index) {
        break;
      }

      this.#swap(index, maxIndex);
      index = maxIndex;
    }
  }

  // Public methods
  add(element, priority) {
    const node = new BinaryHeap.#Element(element, -priority);
    this.#heap.push(node);
    this.#bubbleUp(this.#heap.length - 1);
  }

  pop() {
    if (this.#heap.length === 0) {
      return null;
    }

    if (this.#heap.length === 1) {
      return this.#heap.pop().element;
    }

    const max = this.#heap[0];
    this.#heap[0] = this.#heap.pop();
    this.#bubbleDown(0);

    return max.element;
  }

  isEmpty() {
    return this.#heap.length === 0;
  }
}

const directions = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

function findPath(region, start) {
  const queue = [];
  const visited = new Map();

  queue.push(start);
  visited.set(start.join(","), null);

  while (queue.length) {
    const point = queue.shift();
    const [x, y] = point;

    if (region[y][x] === "S") {
      const path = [];

      let p = point;
      while (p) {
        path.push(p);
        p = visited.get(p.join(","));
      }

      return path.reverse();
    }

    for (const [dx, dy] of directions) {
      const next = [x + dx, y + dy];
      const [nx, ny] = next;
      const cell = region[ny]?.[nx];
      const key = next.join(",");

      if (!cell || cell === "#" || visited.has(key)) {
        continue;
      }

      visited.set(key, point);
      queue.push(next);
    }
  }

  return null;
}

function part1(input) {
  const regions = input
    .trim()
    .split("\n\n")
    .map((region) => region.split("\n").map((line) => line.trim().split("")));

  assert(regions.length > 0);

  let solution = 1;

  for (const region of regions) {
    const robots = [];
    const width = region[0].length;
    const height = region.length;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (region[y][x] === "@") {
          robots.push([x, y]);
          region[y][x] = ".";
        }
      }
    }

    let regionSolution = 0;
    for (const robot of robots) {
      const path = findPath(region, robot);
      regionSolution += path.length - 1;
    }

    solution *= regionSolution;
  }

  return solution;
}

function part2(input) {
  const regions = input
    .trim()
    .split("\n\n")
    .map((region) => region.split("\n").map((line) => line.trim().split("")));

  assert(regions.length > 0);

  let solution = 1;

  for (const region of regions) {
    const width = region[0].length;
    const height = region.length;

    const robots = [];
    const shelters = [];
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (region[y][x] === "@") {
          robots.push([x, y]);
          region[y][x] = ".";
        } else if (region[y][x] === "S") {
          shelters.push([x, y]);
        }
      }
    }

    const distances = region.map((row) => row.map(() => null));
    {
      for (const [x, y] of shelters) {
        distances[y][x] = 0;
      }

      const queue = [...shelters];
      while (queue.length) {
        const [x, y] = queue.shift();
        for (const [dx, dy] of directions) {
          const nx = x + dx;
          const ny = y + dy;
          if (region[ny][nx] === "#" || distances[ny][nx]) {
            continue;
          }
          distances[ny][nx] = distances[y][x] + 1;
          queue.push([nx, ny]);
        }
      }
    }

    let resultPath;
    {
      function dist(robots) {
        return Math.max(...robots.map(([x, y]) => distances[y][x]));
      }

      const queue = new BinaryHeap();
      const visited = new Set();

      queue.add({ path: [], robots }, dist(robots));

      while (!queue.isEmpty()) {
        const { path, robots } = queue.pop();
        const index = robots.map((r) => r.join(",")).join(";");
        if (visited.has(index)) continue;
        visited.add(index);

        if (robots.every(([x, y]) => region[y][x] === "S")) {
          resultPath = path;
          break;
        }

        for (const dir of directions) {
          const [dx, dy] = dir;
          const nextRobots = robots.map((r) => [...r]);
          let moved = false;
          for (const robot of nextRobots) {
            const [x, y] = robot;
            const nx = x + dx;
            const ny = y + dy;
            if (region[ny][nx] === "." || region[ny][nx] === "S") {
              robot[0] = nx;
              robot[1] = ny;
              moved = true;
            }
          }
          if (moved) {
            const nextPath = [...path, dir];
            queue.add(
              { path: nextPath, robots: nextRobots },
              nextPath.length + dist(nextRobots),
            );
          }
        }
      }
    }

    solution *= resultPath.length;
  }

  return solution;
}

await run(config, part1, part2);
