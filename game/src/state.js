// One mutable run state, created fresh per run. Screens: title, map, combat,
// reward, rest, shop, event, victory, defeat. Combat-only fields live under
// G.combat so the map/run layer never has to know about hands and piles.
import { makeRng } from './rng.js';
import { STARTER_DECK, makeCard } from './cards.js';
import { generateMap } from './map.js';

export let G = null;

export function newRun(seed) {
  const rng = makeRng(seed);
  G = {
    seed, rng,
    screen: 'map',
    hp: 80, maxHp: 80, gold: 99,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [],
    map: generateMap(rng),
    atNode: null,          // node id the player stands on (null = trailhead)
    floor: 0,
    combat: null,
    reward: null,          // {cards:[ids], gold, relic}
    shop: null,
    event: null,
    toast: null,
    showDeck: false,
    stats: { battles: 0, cardsPlayed: 0, damageDealt: 0 },
    log: [],
  };
  return G;
}

export function say(msg) {
  G.log.unshift(msg);
  G.log = G.log.slice(0, 5);
}
export function toast(msg) { G.toast = msg; }
export const hasRelic = (id) => G.relics.includes(id);
