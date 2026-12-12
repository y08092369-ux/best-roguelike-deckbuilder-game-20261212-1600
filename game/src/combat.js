// Turn-based combat. The contract with the player: enemy intents are always
// shown before you spend energy; your Block absorbs hits; statuses tick in a
// fixed, readable order (Ember burns, then intents resolve, then your turn).
//   Charted  - marks a beast; Spend the Chart cashes it in, then it is gone
//   Ember    - burns for its stacks at the start of the enemy turn, then -1
//   Exposed  - takes +50% damage;  Gale - deals 25% less damage
import { ENEMIES, NORMAL_ENCOUNTERS, ELITE_ENCOUNTERS } from './enemies.js';
import { CARDS, REWARD_POOL, cardDef, makeCard } from './cards.js';
import { RELICS } from './relics.js';
import { G, say, hasRelic } from './state.js';
import { clamp } from './rng.js';
import { sfx } from './audio.js';

export let fx = []; // floating numbers / hit flashes for the renderer
const float = (who, text, cls = '') => fx.push({ who, text, cls, id: Math.random() });
export const clearFx = () => { fx = fx.filter((f) => Date.now() - f.at < 1100); };
const pushFx = (who, text, cls) => { fx.push({ who, text, cls, id: Math.random(), at: Date.now() }); };

export function startCombat(nodeType) {
  const rng = G.rng;
  const ids = nodeType === 'boss' ? ['boss_atlas_eater']
    : nodeType === 'elite' ? rng.pick(ELITE_ENCOUNTERS)
    : rng.pick(NORMAL_ENCOUNTERS);
  const depth = 1 + G.floor * 0.06;
  G.combat = {
    nodeType, turn: 0, energy: 3, maxEnergy: 3, block: 0,
    player: { gale: 0, exposed: 0 },
    powers: { lantern: 0, master: false, calm: false },
    drawPile: rng.shuffle(G.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    selected: -1, firstAttackUsed: false, over: false,
    enemies: ids.map((id, i) => {
      const def = ENEMIES[id];
      const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * (def.boss ? 1 : depth));
      return { uid: i, defId: id, name: def.name, kind: def.kind, hp, maxHp: hp,
               block: 0, charted: hasRelic('brass_compass') ? 1 : 0,
               ember: 0, exposed: 0, gale: 0, strength: 0,
               pattern: def.pattern, step: rng.int(0, def.pattern.length - 1),
               intent: null, elite: !!def.elite, boss: !!def.boss };
    }),
  };
  if (hasRelic('iron_rigging')) G.combat.block = 8;
  for (const e of G.combat.enemies) e.intent = e.pattern[e.step % e.pattern.length];
  G.screen = 'combat';
  G.log = [];
  say(nodeType === 'boss' ? 'The Atlas-Eater uncoils above the last page.' : 'Sky-beasts block the route!');
  beginPlayerTurn(true);
}

function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = G.rng.shuffle(c.discardPile);
      c.discardPile = [];
      say('Discard shuffled back into the deck.');
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(first = false) {
  const c = G.combat;
  c.turn++;
  c.block = first ? c.block : 0;
  c.maxEnergy = 3 + (c.powers.calm ? 1 : 0);
  c.energy = c.maxEnergy + (first && hasRelic('storm_kettle') ? 1 : 0);
  if (c.powers.lantern) c.block += c.powers.lantern;
  drawCards(5 + (first && hasRelic('silk_sail') ? 1 : 0));
  c.selected = -1;
  say(`— Your turn ${c.turn}. Energy ${c.energy}. Read the intents!`);
}

const alive = () => G.combat.enemies.filter((e) => e.hp > 0);

function damageEnemy(e, raw, opts = {}) {
  const c = G.combat;
  let dmg = raw;
  if (c.player.gale > 0 && !opts.pierce) dmg = Math.floor(dmg * 0.75);
  if (e.exposed > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; dmg -= blocked;
  e.hp -= dmg;
  G.stats.damageDealt += dmg;
  pushFx('foe' + e.uid, blocked && !dmg ? `🛡 ${blocked}` : `-${dmg}`, '');
  if (e.hp <= 0) { e.hp = 0; say(`${e.name} is uncharted — defeated!`); sfx('die'); }
  else sfx('hit');
  return dmg;
}

function damagePlayer(raw) {
  const c = G.combat;
  let dmg = raw;
  if (c.player.exposed > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked; dmg -= blocked;
  G.hp -= dmg;
  pushFx('hero', dmg > 0 ? `-${dmg}` : `🛡 Blocked!`, dmg > 0 ? 'hurt' : 'blk');
  sfx(dmg > 0 ? 'hurt' : 'block');
  if (G.hp <= 0) { G.hp = 0; endRun(false); }
  return dmg;
}

/** Play hand[index]; targetUid required for targeted cards. Returns success. */
export function playCard(index, targetUid = null) {
  const c = G.combat;
  if (!c || c.over) return false;
  const card = c.hand[index];
  if (!card) return false;
  const def = cardDef(card);
  if (def.cost > c.energy) { say(`Not enough Energy for ${def.name}.`); sfx('deny'); return false; }
  const target = targetUid != null ? c.enemies.find((e) => e.uid === targetUid && e.hp > 0) : null;
  if (def.target && !target) { c.selected = index; return false; }

  c.energy -= def.cost;
  c.hand.splice(index, 1);
  c.selected = -1;
  G.stats.cardsPlayed++;
  const hadBlock = c.block > 0;
  say(`You play ${def.name}.`);
  sfx(def.type === 'Attack' ? 'slash' : 'card');

  const targets = def.all ? alive() : target ? [target] : [];
  if (def.dmg) {
    for (const e of targets) {
      for (let h = 0; h < (def.hits || 1); h++) {
        let dmg = def.dmg;
        if (!c.firstAttackUsed && hasRelic('heavy_anchor')) { dmg += 6; c.firstAttackUsed = true; }
        if (e.hp > 0) damageEnemy(e, dmg);
      }
      if (c.powers.master && e.hp > 0) e.charted += 1;
    }
  }
  if (def.blockDmg && target) damageEnemy(target, c.block, { pierce: true });
  if (def.detonate && target) {
    const stacks = target.charted;
    target.charted = 0;
    say(`The chart is spent: ${stacks} Charted × ${def.detonate}!`);
    if (stacks > 0) damageEnemy(target, stacks * def.detonate, { pierce: true });
    else say('No Charted on it — chart it first!');
  }
  if (def.doubleChart && target) target.charted *= 2;
  if (def.chart && target) target.charted += def.chart;
  if (def.allChart) for (const e of alive()) e.charted += def.allChart;
  if (def.ember) for (const e of targets) if (e.hp > 0) e.ember += def.ember;
  if (def.exposed) for (const e of targets) if (e.hp > 0) e.exposed += def.exposed;
  if (def.gale && target) target.gale += def.gale;
  if (def.block) { c.block += def.block; pushFx('hero', `🛡 +${def.block}`, 'blk'); sfx('block'); }
  if (def.heal) { G.hp = clamp(G.hp + def.heal, 0, G.maxHp); pushFx('hero', `+${def.heal} HP`, 'heal'); }
  if (def.energy) c.energy += def.energy;
  if (def.power === 'lantern') c.powers.lantern = def.powerAmt || 3;
  if (def.power === 'master') c.powers.master = true;
  if (def.power === 'calm') c.powers.calm = true;
  if (def.discard) {
    for (let i = 0; i < def.discard && c.hand.length; i++) {
      const [gone] = c.hand.splice(G.rng.int(0, c.hand.length - 1), 1);
      c.discardPile.push(gone);
      say(`Discarded ${cardDef(gone).name}.`);
    }
  }
  if (def.draw) drawCards(def.draw);
  if (def.drawIfBlock && hadBlock) drawCards(def.drawIfBlock);

  (def.exhaust || def.type === 'Power' ? c.exhaustPile : c.discardPile).push(card);
  if (!alive().length) winCombat();
  return true;
}

export function endTurn() {
  const c = G.combat;
  if (!c || c.over) return;
  c.discardPile.push(...c.hand);
  c.hand = [];
  c.selected = -1;
  say('— Enemy turn.');
  // Ember burns first, so a burning beast may die before it can strike.
  for (const e of alive()) {
    if (e.ember > 0) {
      const burn = e.ember + (hasRelic('ember_locket') ? 2 : 0);
      say(`${e.name} burns for ${burn} Ember.`);
      e.ember = Math.max(0, e.ember - 1);
      damageEnemy(e, burn, { pierce: true });
    }
  }
  if (!alive().length) return winCombat();
  for (const e of alive()) {
    const it = e.intent;
    e.block = 0;
    if (it.k === 'attack') {
      let d = it.d + e.strength;
      if (e.gale > 0) d = Math.floor(d * 0.75);
      for (let h = 0; h < (it.hits || 1); h++) {
        say(`${e.name} attacks for ${d}.`);
        damagePlayer(d);
        if (G.screen === 'defeat') return;
      }
    } else if (it.k === 'defend') { e.block += it.n; say(`${e.name} defends (+${it.n} Block).`); }
    else if (it.k === 'buff') { e.strength += it.n; say(`${e.name} grows stronger (+${it.n}).`); }
    else if (it.k === 'gale') { c.player.gale += it.n; say(`${e.name} winds you: Gale ${it.n}.`); }
    else if (it.k === 'exposed') { c.player.exposed += it.n; say(`${e.name} exposes you!`); }
    e.step++;
    e.intent = e.pattern[e.step % e.pattern.length];
    if (e.exposed > 0) e.exposed--;
    if (e.gale > 0) e.gale--;
  }
  if (c.player.gale > 0) c.player.gale--;
  if (c.player.exposed > 0) c.player.exposed--;
  beginPlayerTurn();
}

function winCombat() {
  const c = G.combat;
  if (c.over) return;
  c.over = true;
  G.stats.battles++;
  sfx('win');
  if (hasRelic('mending_chart')) G.hp = clamp(G.hp + 4, 0, G.maxHp);
  if (c.nodeType === 'boss') return endRun(true);
  let gold = c.nodeType === 'elite' ? G.rng.int(45, 65) : G.rng.int(18, 32);
  if (hasRelic('gold_astrolabe')) gold = Math.round(gold * 1.25);
  G.gold += gold;
  const pool = G.rng.shuffle(REWARD_POOL);
  const weighted = [...pool].sort((a, b) =>
    ({ common: 0, uncommon: 1, rare: 2 }[CARDS[a].rarity] + G.rng.next() * 1.6) -
    ({ common: 0, uncommon: 1, rare: 2 }[CARDS[b].rarity] + G.rng.next() * 1.6));
  let relic = null;
  if (c.nodeType === 'elite') {
    const unowned = Object.keys(RELICS).filter((id) => !G.relics.includes(id));
    if (unowned.length) { relic = G.rng.pick(unowned); G.relics.push(relic); }
  }
  G.reward = { cards: weighted.slice(0, 3), gold, relic };
  G.screen = 'reward';
}

export function takeReward(id) {
  if (id) { G.deck.push(makeCard(id)); say(`Added ${CARDS[id].name} to your deck.`); }
  G.reward = null;
  G.combat = null;
  G.screen = 'map';
}

function endRun(won) {
  if (G.combat) G.combat.over = true;
  G.screen = won ? 'victory' : 'defeat';
  sfx(won ? 'fanfare' : 'lose');
}
