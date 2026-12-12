// Deterministic showcase scenes for screenshots (?shot=combat|map|reward|boss).
// These set up real game state through the same code paths as play — a run in
// progress, mid-turn — so a screenshot is a render of the game, not a mockup.
import { newRun, G } from './state.js';
import { startCombat } from './combat.js';
import { makeCard } from './cards.js';

export function setupShot(name, seed) {
  newRun(seed);
  G.floor = 4; G.gold = 137; G.hp = 64;
  G.relics = ['brass_compass', 'iron_rigging', 'ember_locket'];
  G.deck.push(makeCard('detonate'), makeCard('ink_storm'), makeCard('second_wind'), makeCard('ember_dart', true));
  // Mark the road already travelled so the map tells a story.
  for (const n of G.map.nodes) if (n.row < 3) n.done = true;
  const row3 = G.map.nodes.filter((n) => n.row === 3);
  if (row3[0]) { row3[0].done = true; G.atNode = row3[0].id; }

  if (name === 'map') { G.screen = 'map'; return; }
  if (name === 'reward') {
    G.reward = { cards: ['detonate', 'tempest', 'storm_lantern'], gold: 27, relic: 'silk_sail' };
    G.relics.push('silk_sail');
    G.screen = 'reward';
    return;
  }
  // combat / boss: a mid-turn hand that shows the combo plan.
  startCombat(name === 'boss' ? 'boss' : 'battle');
  if (name !== 'boss') {
    // Force a readable two-beast fight regardless of the seed's encounter.
    for (let tries = 0; G.combat.enemies.length !== 2 && tries < 40; tries++) startCombat('battle');
  }
  const cc = G.combat;
  cc.hand = ['chart_beast', 'detonate', 'canvas_guard', 'ember_dart', 'tailwind'].map((id) => makeCard(id));
  cc.energy = 3; cc.maxEnergy = 3; cc.block = 8; cc.turn = 3;
  cc.discardPile = [makeCard('gust_jab'), makeCard('gust_jab'), makeCard('canvas_guard')];
  cc.exhaustPile = [makeCard('survey')];
  cc.enemies.forEach((e, i) => {
    e.charted = i === 0 ? 3 : 1;
    e.ember = i === 0 ? 2 : 0;
    e.hp = Math.round(e.maxHp * (i === 0 ? 0.62 : 0.85));
    e.intent = i === 0 ? { k: 'attack', d: 12 } : { k: 'defend', n: 10 };
    if (e.boss) { e.hp = 104; e.intent = { k: 'attack', d: 9, hits: 2 }; e.strength = 3; }
  });
  G.log = ['— Your turn 3. Energy 3. Read the intents!',
           'Chart the Beast marked it: 3 Charted ready to spend.',
           'Ember burns at the end of their turn.'];
  G.screen = 'combat';
}
