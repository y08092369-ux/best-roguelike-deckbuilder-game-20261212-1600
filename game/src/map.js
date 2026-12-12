// The branching atlas: 9 rows of rooms climbing to the Atlas-Eater.
// Row 0 is always a battle, the middle row a rest, the last the boss;
// in between, battles mix with elites, shops, rests and strange events.
// Edges only run upward to nearby columns, so routes are real choices:
// greedy gold through elites, or safe rests before the boss.
export const NODE_ICON = { battle:'⚔', elite:'💀', rest:'🔥', shop:'🪙', event:'❓', boss:'🐉' };
export const NODE_LABEL = { battle:'Battle', elite:'ELITE', rest:'Rest', shop:'Shop', event:'Event', boss:'BOSS' };
export const ROWS = 9;

export function generateMap(rng) {
  const nodes = [];
  const byRow = [];
  for (let row = 0; row < ROWS; row++) {
    const cols = row === ROWS - 1 ? [2] : row === 0 ? [1, 3] : [0, 1, 2, 3, 4].filter(() => rng.chance(0.72));
    if (cols.length < 2 && row < ROWS - 1) cols.push(2);
    byRow[row] = cols.map((col) => {
      const type = nodeType(rng, row);
      const node = { id: `r${row}c${col}`, row, col, type, next: [], done: false,
                     x: 12 + col * 19 + rng.int(-3, 3), y: 91 - row * 9.3 };
      nodes.push(node);
      return node;
    });
  }
  for (let row = 0; row < ROWS - 1; row++) {
    for (const node of byRow[row]) {
      const reachable = byRow[row + 1].filter((n) => Math.abs(n.col - node.col) <= 1);
      const targets = reachable.length ? reachable : [nearest(byRow[row + 1], node.col)];
      // Keep 1-2 outgoing roads so the map reads as routes, not a web.
      node.next = rng.shuffle(targets).slice(0, targets.length > 1 && rng.chance(0.75) ? 2 : 1).map((n) => n.id);
    }
    // Every room above must be enterable from somewhere.
    for (const up of byRow[row + 1]) {
      if (!byRow[row].some((n) => n.next.includes(up.id))) {
        nearest(byRow[row], up.col).next.push(up.id);
      }
    }
  }
  return { nodes, byId: Object.fromEntries(nodes.map((n) => [n.id, n])) };
}

function nearest(list, col) {
  return [...list].sort((a, b) => Math.abs(a.col - col) - Math.abs(b.col - col))[0];
}

function nodeType(rng, row) {
  if (row === 0) return 'battle';
  if (row === ROWS - 1) return 'boss';
  if (row === ROWS - 2) return rng.pick(['rest','rest','shop','battle']); // a breath before the boss
  if (row === 4) return rng.pick(['rest', 'shop', 'event']);
  const roll = rng.next();
  if (roll < 0.58) return 'battle';
  if (roll < 0.66) return 'elite';
  if (roll < 0.80) return 'event';
  if (roll < 0.88) return 'shop';
  return 'rest';
}

/** Node ids the player may enter next from where they stand. */
export function availableNodes(G) {
  if (!G.atNode) return G.map.nodes.filter((n) => n.row === 0).map((n) => n.id);
  return G.map.byId[G.atNode].next;
}
