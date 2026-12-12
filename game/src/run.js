// The run layer between rooms: entering map nodes, rest sites, the shop and
// strange events. Combat itself lives in combat.js; this file only decides
// what a room offers and applies the player's choice.
import { G, say, toast } from './state.js';
import { CARDS, REWARD_POOL, RARITY_PRICE, cardDef, makeCard } from './cards.js';
import { RELICS } from './relics.js';
import { startCombat } from './combat.js';
import { clamp } from './rng.js';
import { sfx } from './audio.js';

export function enterNode(nodeId) {
  const node = G.map.byId[nodeId];
  if (!node || node.done) return;
  node.done = true;
  G.atNode = nodeId;
  G.floor = node.row + 1;
  sfx('step');
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node.type);
  else if (node.type === 'rest') G.screen = 'rest';
  else if (node.type === 'shop') openShop();
  else if (node.type === 'event') openEvent();
}

export function restHeal() {
  const healed = Math.round(G.maxHp * 0.3);
  G.hp = clamp(G.hp + healed, 0, G.maxHp);
  toast(`You rest by the lantern. +${healed} HP.`);
  sfx('win');
  G.screen = 'map';
}
export function restUpgrade(index) {
  const card = G.deck[index];
  if (!card || card.upgraded) return;
  card.upgraded = true;
  toast(`${CARDS[card.id].name} upgraded to ${cardDef(card).name}!`);
  sfx('gold');
  G.screen = 'map';
}

function openShop() {
  const rng = G.rng;
  const cards = rng.shuffle(REWARD_POOL).slice(0, 3)
    .map((id) => ({ id, price: RARITY_PRICE[CARDS[id].rarity] + rng.int(-8, 12), sold: false }));
  const unowned = Object.keys(RELICS).filter((id) => !G.relics.includes(id));
  G.shop = {
    cards,
    relic: unowned.length ? { id: rng.pick(unowned), price: 150, sold: false } : null,
    healPrice: 50, healed: false, removePrice: 75, removed: false,
  };
  G.screen = 'shop';
}
export function buyCard(i) {
  const item = G.shop.cards[i];
  if (!item || item.sold || G.gold < item.price) return sfx('deny');
  G.gold -= item.price; item.sold = true;
  G.deck.push(makeCard(item.id));
  toast(`Bought ${CARDS[item.id].name}. It joins your deck.`);
  sfx('gold');
}
export function buyRelic() {
  const r = G.shop.relic;
  if (!r || r.sold || G.gold < r.price) return sfx('deny');
  G.gold -= r.price; r.sold = true;
  G.relics.push(r.id);
  toast(`Relic gained: ${RELICS[r.id].name}!`);
  sfx('gold');
}
export function buyHeal() {
  if (G.shop.healed || G.gold < G.shop.healPrice) return sfx('deny');
  G.gold -= G.shop.healPrice; G.shop.healed = true;
  G.hp = clamp(G.hp + 25, 0, G.maxHp);
  toast('Patched up. +25 HP.');
  sfx('gold');
}
export function buyRemove(index) {
  if (G.shop.removed || G.gold < G.shop.removePrice || !G.deck[index]) return sfx('deny');
  G.gold -= G.shop.removePrice; G.shop.removed = true;
  const [gone] = G.deck.splice(index, 1);
  toast(`Burned ${cardDef(gone).name} from your deck. Thinner is stronger.`);
  sfx('gold');
  G.screen = 'shop';
}

const EVENTS = [
  { id:'shrine', icon:'🗿', title:'Shrine of the First Cartographer',
    text:'A stone hand holds an unfinished map. Offer blood, and the map finishes itself.',
    choices:[
      { label:'Offer 8 HP → gain a random Relic', run() {
          G.hp = Math.max(1, G.hp - 8);
          const unowned = Object.keys(RELICS).filter((id) => !G.relics.includes(id));
          if (unowned.length) { const r = G.rng.pick(unowned); G.relics.push(r); return `The map glows. Relic gained: ${RELICS[r].name}!`; }
          G.gold += 80; return 'The map glows. +80 gold spills out.';
        } },
      { label:'Leave it be → heal 10 HP', run() { G.hp = clamp(G.hp + 10, 0, G.maxHp); return 'You rest in its shadow. +10 HP.'; } },
    ] },
  { id:'wreck', icon:'🚢', title:'A Wrecked Sky-Barge',
    text:'Cargo nets sway in the wind. Something glints below deck — and something breathes.',
    choices:[
      { label:'Climb down → +90 gold, lose 6 HP', run() { G.gold += 90; G.hp = Math.max(1, G.hp - 6); return 'Rich, and only slightly bitten. +90 gold.'; } },
      { label:'Take the safe salvage → a random card', run() {
          const id = G.rng.pick(REWARD_POOL); G.deck.push(makeCard(id));
          return `You salvage a chart: ${CARDS[id].name} joins your deck.`;
        } },
    ] },
  { id:'wind', icon:'🌬️', title:'A Singing Crosswind',
    text:'The wind hums a route you have never flown. Follow it, or anchor and mend your sails.',
    choices:[
      { label:'Follow the song → upgrade a random card', run() {
          const plain = G.deck.filter((c) => !c.upgraded);
          if (!plain.length) { G.gold += 50; return 'Every chart is already perfect. +50 gold.'; }
          const c = G.rng.pick(plain); c.upgraded = true;
          return `The wind rewrites ${CARDS[c.id].name} into ${cardDef(c).name}!`;
        } },
      { label:'Anchor & mend → heal 16 HP', run() { G.hp = clamp(G.hp + 16, 0, G.maxHp); return 'Sails mended, tea drunk. +16 HP.'; } },
    ] },
];
function openEvent() {
  G.event = G.rng.pick(EVENTS);
  G.screen = 'event';
}
export function chooseEvent(i) {
  const choice = G.event.choices[i];
  if (!choice) return;
  toast(choice.run());
  sfx('gold');
  G.event = null;
  G.screen = 'map';
}
export { say };
