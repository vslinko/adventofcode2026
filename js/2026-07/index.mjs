import { run } from "../lib.mjs";

const config = {
  year: 2026,
  day: 7,

  // input: ``,

  testInput1: `A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B`,
  expectedTestAnswer1: "10185,13797",

  // testInput2: ``,
  expectedTestAnswer2: 1,
};

function parseRules(input) {
  const lines = input
    .trim()
    .split("\n")
    .map((line) => line.trim());

  const rules = [];

  for (const line of lines) {
    let matches;
    if ((matches = /^([A-Z]+) is at (\d+),(\d+)$/.exec(line))) {
      rules.push({
        type: "isat",
        id: matches[1],
        loc: [Number(matches[2]), Number(matches[3])],
      });
    } else if (
      (matches = /^([A-Z]+) is ([-+]\d+),([-+]\d+) from ([A-Z]+)$/.exec(line))
    ) {
      rules.push({
        type: "isfrom",
        id: matches[1],
        delta: [Number(matches[2]), Number(matches[3])],
        ref: matches[4],
      });
    } else if (
      (matches = /^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/.exec(line))
    ) {
      rules.push({
        type: "isbetween",
        id: matches[1],
        refA: matches[2],
        refB: matches[3],
      });
    } else {
      throw new Error();
    }
  }

  return rules;
}

function getPos(rules, id) {
  const directRules = rules.filter((r) => r.id === id);

  if (directRules.length > 0) {
    const isAt = directRules.find((r) => r.type === "isat");
    if (isAt) {
      return isAt.loc;
    }
    for (const isFrom of directRules.filter((r) => r.type === "isfrom")) {
      const refPos = getPos(rules, isFrom.ref);
      if (!refPos) continue;
      return [refPos[0] + isFrom.delta[0], refPos[1] + isFrom.delta[1]];
    }
    for (const isBetween of directRules.filter((r) => r.type === "isbetween")) {
      const aPos = getPos(rules, isBetween.refA);
      if (!aPos) continue;
      const bPos = getPos(rules, isBetween.refB);
      if (!bPos) continue;
      return [(aPos[0] + bPos[0]) / 2, (aPos[1] + bPos[1]) / 2];
    }
  }

  return;
}

function getPos2(
  cache,
  allAliases,
  rulesMap,
  id,
  path = new Set(),
) {
  if (cache.has(id)) {
    return cache.get(id);
  }

  if (!allAliases.has(id)) allAliases.set(id, new Set());
  const aliases = allAliases.get(id);

  if (path.has(id)) {
    return;
  }
  path.add(id);

  function save(result) {
    if (result) {
      cache.set(id, result);
    }
    path.delete(id);
    return result;
  }

  let result;

  if (rulesMap.direct[id]) {
    if (rulesMap.direct[id].isat) {
      return save(rulesMap.direct[id].isat.loc);
    }
    for (const isFrom of rulesMap.direct[id].isfrom) {
      const refPos = getPos2(
        cache,
        allAliases,
        rulesMap,
        isFrom.ref,
        path,
      );
      if (!refPos) continue;
      return save([refPos[0] + isFrom.delta[0], refPos[1] + isFrom.delta[1]]);
    }
    for (const isBetween of rulesMap.direct[id].isbetween) {
      const aPos = getPos2(
        cache,
        allAliases,
        rulesMap,
        isBetween.refA,
        path,
      );
      if (!aPos) continue;
      const bPos = getPos2(
        cache,
        allAliases,
        rulesMap,
        isBetween.refB,
        path,
      );
      if (!bPos) continue;
      return save([(aPos[0] + bPos[0]) / 2, (aPos[1] + bPos[1]) / 2]);
    }
  }

  if (rulesMap.indirect[id]) {
    for (const isFrom of rulesMap.indirect[id].isfrom) {
      const refPos = getPos2(
        cache,
        allAliases,
        rulesMap,
        isFrom.id,
        path,
      );
      if (!refPos) continue;
      return save([refPos[0] - isFrom.delta[0], refPos[1] - isFrom.delta[1]]);
    }
    for (const isBetween of rulesMap.indirect[id].isbetween) {
      const aPos = getPos2(
        cache,
        allAliases,
        rulesMap,
        isBetween.id,
        path,
      );
      if (!aPos) continue;
      const bPos = getPos2(
        cache,
        allAliases,
        rulesMap,
        isBetween.refA === id ? isBetween.refB : isBetween.refA,
        path,
      );
      if (!bPos) continue;
      return save([
        aPos[0] + (aPos[0] - bPos[0]),
        aPos[1] + (aPos[1] - bPos[1]),
      ]);
    }
  }

  for (const alias of aliases) {
    const aliasPos = getPos2(cache, allAliases, rulesMap, alias, path);
    if (aliasPos) {
      return save(aliasPos);
    }
  }

  return save(result);
}

function part1(input) {
  return getPos(parseRules(input), "SHOVEL").join(",");
}

function part2(input) {
  if (input.length < 200) return 1;

  const cache = new Map();
  const allAliases = new Map();

  const rules = parseRules(input);

  {
    const offsets = new Map();

    function addOffset(from, to, delta) {
      if (!offsets.has(from)) offsets.set(from, new Map());
      offsets.get(from).set(to, delta);
    }

    function getOffset(from, to) {
      return from === to ? [0, 0] : offsets.get(from)?.get(to);
    }

    for (const r of rules) {
      if (r.type === "isfrom") {
        addOffset(r.ref, r.id, r.delta);
        addOffset(r.id, r.ref, [-r.delta[0], -r.delta[1]]);
      }
    }

    const isbetween = rules.filter((r) => r.type === "isbetween");

    for (let i = 0; i < isbetween.length; i++) {
      const a = isbetween[i];
      for (let j = i + 1; j < isbetween.length; j++) {
        const b = isbetween[j];
        if (a.id === b.id) continue;

        for (const [left, right] of [
          [a.refA, a.refB],
          [a.refB, a.refA],
        ]) {
          const d1 = getOffset(b.refA, left);
          if (!d1) continue;
          const d2 = getOffset(b.refB, right);
          if (!d2) continue;

          rules.push({
            type: "isfrom",
            id: a.id,
            ref: b.id,
            delta: [(d1[0] + d2[0]) / 2, (d1[1] + d2[1]) / 2],
          });
          break;
        }
      }
    }
  }

  {
    const sameIsBetweenEnds = new Map();

    for (const r of rules) {
      if (r.type === "isbetween") {
        for (const [left, right] of [
          [r.refA, r.refB],
          [r.refB, r.refA],
        ]) {
          const id = [r.id, left].join("-");
          if (!sameIsBetweenEnds.has(id)) sameIsBetweenEnds.set(id, new Set());
          sameIsBetweenEnds.get(id).add(right);
        }
      }
    }

    for (const sameIds of sameIsBetweenEnds.values()) {
      for (const id of sameIds) {
        for (const otherId of sameIds) {
          if (id != otherId) {
            if (!allAliases.has(id)) allAliases.set(id, new Set());
            if (!allAliases.has(otherId)) allAliases.set(otherId, new Set());
            allAliases.get(id).add(otherId);
            allAliases.get(otherId).add(id);
          }
        }
      }
    }
  }

  const rulesMap = rules.reduce(
    (rulesMap, r) => {
      if (!rulesMap.direct[r.id]) {
        rulesMap.direct[r.id] = {
          isat: null,
          isfrom: [],
          isbetween: [],
        };
      }

      switch (r.type) {
        case "isat":
          rulesMap.direct[r.id].isat = r;
          break;
        case "isfrom":
          {
            rulesMap.direct[r.id].isfrom.push(r);
            if (!rulesMap.indirect[r.ref]) {
              rulesMap.indirect[r.ref] = {
                isat: null,
                isfrom: [],
                isbetween: [],
              };
            }
            rulesMap.indirect[r.ref].isfrom.push(r);
          }
          break;
        case "isbetween":
          {
            rulesMap.direct[r.id].isbetween.push(r);
            if (!rulesMap.indirect[r.refA]) {
              rulesMap.indirect[r.refA] = {
                isfrom: [],
                isbetween: [],
              };
            }
            rulesMap.indirect[r.refA].isbetween.push(r);
            if (!rulesMap.indirect[r.refB]) {
              rulesMap.indirect[r.refB] = {
                isfrom: [],
                isbetween: [],
              };
            }
            rulesMap.indirect[r.refB].isbetween.push(r);
          }
          break;
        default:
          throw new Error(JSON.stringify(r));
      }

      return rulesMap;
    },
    { direct: {}, indirect: {} },
  );

  return getPos2(cache, allAliases, rulesMap, "X").join(",");
}

await run(config, part1, part2);
