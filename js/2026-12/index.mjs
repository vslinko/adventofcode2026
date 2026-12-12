import { run } from "../lib.mjs";

const config = {
  year: 2026,
  day: 12,

  // input: ``,

  testInput1: `Room "T":

92tt9
2929t
TTt2T
ttt29
99t9t

##.##
##..#
..#..
#...#
##.##


Room "t":

t9tt9
9t2tt
t9t9t
tt22t
9tt29

##.##
##..#
..#..
#..##
##.##


Room "9":

92229
ttt9t
t2ttt
t9t29
9tt9t

##.##
###.#
..#..
#.###
##.##


Room "2":

92299
222t2
222t2
9t222
29229

##.##
#..##
..#..
##..#
##.##`,
  expectedTestAnswer1: 19472200,

  // testInput2: ``,
  expectedTestAnswer2: null,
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

function connect(graph, a, b, distance) {
  if (!graph.has(a)) graph.set(a, []);
  if (!graph.has(b)) graph.set(b, []);
  graph.get(a).push([b, distance]);
  graph.get(b).push([a, distance]);
}

function getDistancesMap(graph, startId) {
  const distances = new Map([[startId, 0]]);
  const queue = new BinaryHeap();
  queue.add([startId, 0], 0);

  while (!queue.isEmpty()) {
    const [id, distance] = queue.pop();

    if (!graph.has(id)) {
      continue;
    }

    for (const [nextId, extraDistance] of graph.get(id)) {
      const nextDistance = distance + extraDistance;

      if (!distances.has(nextId) || nextDistance < distances.get(nextId)) {
        distances.set(nextId, nextDistance);
        queue.add([nextId, nextDistance], nextDistance);
      }
    }
  }

  return distances;
}

function getId(x, y) {
  return `${x},${y}`;
}

function makeRoutes(graph, doors) {
  const routes = [];
  const goodDoors = new Set();

  for (let a = 0; a < doors.length - 1; a++) {
    const from = doors[a];
    const distances = getDistancesMap(graph, getId(from.x, from.y));

    for (let b = a + 1; b < doors.length; b++) {
      const to = doors[b];
      const distance = distances.get(getId(to.x, to.y));

      if (!distance) {
        continue;
      }

      goodDoors.add(from);
      goodDoors.add(to);
      routes.push([from, to, distance]);
    }
  }

  return { doors: goodDoors, routes };
}

function getMundaneRoutes(grid) {
  const size = grid.length;
  const graph = new Map();
  const doors = [];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (grid[y][x] !== ".") {
        continue;
      }

      if (grid[y][x - 1] === ".") {
        connect(graph, getId(x, y), getId(x - 1, y), 1);
      }
      if (grid[y - 1]?.[x] === ".") {
        connect(graph, getId(x, y), getId(x, y - 1), 1);
      }

      if (x === 0 || y === 0 || x === size - 1 || y === size - 1) {
        doors.push({ x, y });
      }
    }
  }

  return makeRoutes(graph, doors);
}

function getRecursiveRoutes(pattern, children, childSize) {
  const newSize = pattern.length * childSize;
  const graph = new Map();
  const doors = [];

  for (let y = 0; y < pattern.length; y++) {
    for (let x = 0; x < pattern[y].length; x++) {
      const child = children.get(pattern[y][x]);
      const offsetX = x * childSize;
      const offsetY = y * childSize;

      for (const door of child.doors) {
        const newDoor = {
          x: offsetX + door.x,
          y: offsetY + door.y,
        };
        const newDoorId = getId(newDoor.x, newDoor.y);

        if (door.x === 0) {
          const leftDoorId = getId(newDoor.x - 1, newDoor.y);
          if (graph.has(leftDoorId)) {
            connect(graph, newDoorId, leftDoorId, 1);
          }
        }
        if (door.y === 0) {
          const topDoorId = getId(newDoor.x, newDoor.y - 1);
          if (graph.has(topDoorId)) {
            connect(graph, newDoorId, topDoorId, 1);
          }
        }

        if (
          newDoor.x === 0 ||
          newDoor.y === 0 ||
          newDoor.x === newSize - 1 ||
          newDoor.y === newSize - 1
        ) {
          doors.push(newDoor);
        }
      }

      for (const [a, b, distance] of child.routes) {
        connect(
          graph,
          getId(offsetX + a.x, offsetY + a.y),
          getId(offsetX + b.x, offsetY + b.y),
          distance,
        );
      }
    }
  }

  return makeRoutes(graph, doors);
}

function part1(input) {
  const rooms = input
    .trim()
    .split("\n\n\n")
    .map((block) => {
      const [header, recursive, mundane] = block.split("\n\n");

      return {
        name: header.split('"')[1],
        recursive: recursive.split("\n").map((l) => l.trim()),
        mundane: mundane.split("\n").map((l) => l.trim()),
      };
    });

  let size = rooms[0].mundane.length;
  let routes = new Map();
  for (const { name, mundane } of rooms) {
    routes.set(name, getMundaneRoutes(mundane));
  }

  for (let i = 0; i <= 8; i++) {
    const nextRoutes = new Map();
    for (const { name, recursive } of rooms) {
      nextRoutes.set(name, getRecursiveRoutes(recursive, routes, size));
    }
    size *= rooms[0].recursive.length;
    routes = nextRoutes;
  }

  let solution = null;

  for (const [a, b, distance] of routes.get("T").routes) {
    if ((a.x === 0 && b.x === size - 1) || (b.x === 0 && a.x === size - 1)) {
      if (!solution || distance < solution) {
        solution = distance;
      }
    }
  }

  return solution;
}

await run(config, part1);
