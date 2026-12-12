// The card pool of ASHEN ATLAS. You are a storm-cartographer: you Chart
// sky-beasts, then spend the chart. Three plans braid through the pool:
//   CHART -> DETONATE  (mark a beast, then cash the mark in for a burst)
//   BLOCK -> BARRAGE   (bank Canvas block, then throw it back as damage)
//   DRAW / DISCARD     (cycle fast, and get paid for what you throw away)
// Effect fields are read by combat.js; `up` is the upgraded (+) version.
export const CARDS = {
  gust_jab:    { name:'Gust Jab',        cost:1, type:'Attack', rarity:'common',   art:'💨', hue:'#bfe8df', target:true,  dmg:7,  text:'Deal <b>7</b> damage.', up:{dmg:10, text:'Deal <b>10</b> damage.'} },
  canvas_guard:{ name:'Canvas Guard',    cost:1, type:'Skill',  rarity:'common',   art:'⛵', hue:'#cfe0f2', block:7, text:'Gain <b>7 Block</b>.', up:{block:10, text:'Gain <b>10 Block</b>.'} },
  chart_beast: { name:'Chart the Beast', cost:1, type:'Skill',  rarity:'common',   art:'🧭', hue:'#f2e3b8', target:true, chart:2, draw:1, text:'Apply <b>2 Charted</b>. Draw <b>1</b>.', up:{chart:3, text:'Apply <b>3 Charted</b>. Draw <b>1</b>.'} },
  tailwind:    { name:'Tailwind',        cost:0, type:'Skill',  rarity:'common',   art:'🌬️', hue:'#d7f0e6', draw:2, exhaust:true, text:'Draw <b>2</b>. <i>Exhaust.</i>', up:{draw:3, text:'Draw <b>3</b>. <i>Exhaust.</i>'} },
  ember_dart:  { name:'Ember Dart',      cost:1, type:'Attack', rarity:'common',   art:'🔥', hue:'#f6cfae', target:true, dmg:4, ember:3, text:'Deal <b>4</b>. Apply <b>3 Ember</b> (burns each turn).', up:{dmg:6, ember:4, text:'Deal <b>6</b>. Apply <b>4 Ember</b>.'} },
  squall_cut:  { name:'Squall Cut',      cost:1, type:'Attack', rarity:'common',   art:'🌪️', hue:'#c9e4ee', target:true, dmg:3, hits:2, text:'Deal <b>3</b> damage <b>twice</b>.', up:{dmg:4, text:'Deal <b>4</b> damage <b>twice</b>.'} },
  iron_sail:   { name:'Iron Sail',       cost:2, type:'Skill',  rarity:'common',   art:'🛡️', hue:'#d8dbe2', block:13, text:'Gain <b>13 Block</b>.', up:{block:17, text:'Gain <b>17 Block</b>.'} },
  crosswind:   { name:'Crosswind',       cost:1, type:'Skill',  rarity:'common',   art:'🍃', hue:'#d2ecd8', target:true, gale:2, block:4, text:'Apply <b>2 Gale</b> (attacks −25%). Gain <b>4 Block</b>.', up:{gale:3, block:6, text:'Apply <b>3 Gale</b>. Gain <b>6 Block</b>.'} },
  survey:      { name:'Quick Survey',    cost:0, type:'Skill',  rarity:'common',   art:'🔭', hue:'#e8e0c8', draw:1, energy:1, exhaust:true, text:'Draw <b>1</b>. Gain <b>1 Energy</b>. <i>Exhaust.</i>', up:{draw:2, text:'Draw <b>2</b>. Gain <b>1 Energy</b>. <i>Exhaust.</i>'} },
  ballast:     { name:'Drop Ballast',    cost:1, type:'Attack', rarity:'common',   art:'⚓', hue:'#cfd6de', target:true, dmg:8, discard:1, text:'Deal <b>8</b>. Discard <b>1</b> card.', up:{dmg:11, text:'Deal <b>11</b>. Discard <b>1</b> card.'} },

  detonate:    { name:'Spend the Chart', cost:1, type:'Attack', rarity:'uncommon', art:'💥', hue:'#f4d9a0', target:true, detonate:5, text:'Deal <b>5</b> per <b>Charted</b> on the target, then remove it.', up:{detonate:7, text:'Deal <b>7</b> per <b>Charted</b>, then remove it.'} },
  barrage:     { name:'Canvas Barrage',  cost:2, type:'Attack', rarity:'uncommon', art:'🎯', hue:'#cfe0f2', target:true, blockDmg:1, text:'Deal damage equal to your <b>Block</b>.', up:{cost:1, text:'Deal damage equal to your <b>Block</b>.'} },
  storm_lantern:{name:'Storm Lantern',   cost:1, type:'Power',  rarity:'uncommon', art:'🏮', hue:'#f6dfae', power:'lantern', text:'<b>Power:</b> at turn start, gain <b>3 Block</b>.', up:{powerAmt:5, text:'<b>Power:</b> at turn start, gain <b>5 Block</b>.'} },
  ink_storm:   { name:'Ink Storm',       cost:2, type:'Attack', rarity:'uncommon', art:'🖋️', hue:'#d9d2ee', all:true, dmg:8, exposed:1, text:'Deal <b>8</b> to <b>ALL</b> enemies. Apply <b>1 Exposed</b> (+50% taken).', up:{dmg:11, text:'Deal <b>11</b> to <b>ALL</b>. Apply <b>1 Exposed</b>.'} },
  second_wind: { name:'Second Wind',     cost:1, type:'Skill',  rarity:'uncommon', art:'🌀', hue:'#cdeee6', draw:2, block:5, text:'Draw <b>2</b>. Gain <b>5 Block</b>.', up:{draw:3, block:7, text:'Draw <b>3</b>. Gain <b>7 Block</b>.'} },
  salvage:     { name:'Salvage Rig',     cost:1, type:'Skill',  rarity:'uncommon', art:'🪝', hue:'#e6dcc2', discard:2, energy:2, draw:1, text:'Discard <b>2</b>. Gain <b>2 Energy</b>, draw <b>1</b>.', up:{energy:3, text:'Discard <b>2</b>. Gain <b>3 Energy</b>, draw <b>1</b>.'} },
  flare_chart: { name:'Flare Chart',     cost:0, type:'Skill',  rarity:'uncommon', art:'✨', hue:'#f2e3b8', allChart:1, exhaust:true, text:'Apply <b>1 Charted</b> to <b>ALL</b> enemies. <i>Exhaust.</i>', up:{allChart:2, text:'Apply <b>2 Charted</b> to <b>ALL</b>. <i>Exhaust.</i>'} },
  rime_edge:   { name:'Rime Edge',       cost:2, type:'Attack', rarity:'uncommon', art:'❄️', hue:'#d2e8f6', target:true, dmg:13, gale:1, text:'Deal <b>13</b>. Apply <b>1 Gale</b>.', up:{dmg:17, text:'Deal <b>17</b>. Apply <b>1 Gale</b>.'} },
  anchorfall:  { name:'Anchorfall',      cost:2, type:'Attack', rarity:'uncommon', art:'⚓', hue:'#c8cfda', target:true, dmg:10, chart:2, text:'Deal <b>10</b>. Apply <b>2 Charted</b>.', up:{dmg:14, chart:3, text:'Deal <b>14</b>. Apply <b>3 Charted</b>.'} },
  kite_shield: { name:'Kite Shield',     cost:1, type:'Skill',  rarity:'uncommon', art:'🪁', hue:'#f0dcc8', block:7, drawIfBlock:1, text:'Gain <b>7 Block</b>. If you already had Block, draw <b>1</b>.', up:{block:10, text:'Gain <b>10 Block</b>. If you already had Block, draw <b>1</b>.'} },

  tempest:     { name:'Living Tempest',  cost:3, type:'Attack', rarity:'rare',     art:'⛈️', hue:'#c4cdea', all:true, dmg:16, ember:2, text:'Deal <b>16</b> to <b>ALL</b> enemies. Apply <b>2 Ember</b> to all.', up:{dmg:21, text:'Deal <b>21</b> to <b>ALL</b>. Apply <b>2 Ember</b> to all.'} },
  master_chart:{ name:'Master Chart',    cost:2, type:'Power',  rarity:'rare',     art:'🗺️', hue:'#f2e3b8', power:'master', text:'<b>Power:</b> your attacks apply <b>1 Charted</b>.', up:{cost:1, text:'<b>Power:</b> your attacks apply <b>1 Charted</b>.'} },
  phoenix_sail:{ name:'Phoenix Sail',    cost:2, type:'Skill',  rarity:'rare',     art:'🔥', hue:'#f6cfae', block:10, heal:6, exhaust:true, text:'Gain <b>10 Block</b>. Heal <b>6</b>. <i>Exhaust.</i>', up:{block:14, heal:9, text:'Gain <b>14 Block</b>. Heal <b>9</b>. <i>Exhaust.</i>'} },
  skyhook:     { name:'Skyhook',         cost:1, type:'Attack', rarity:'rare',     art:'🪝', hue:'#e6dcc2', target:true, dmg:7, draw:2, text:'Deal <b>7</b>. Draw <b>2</b>.', up:{dmg:10, draw:3, text:'Deal <b>10</b>. Draw <b>3</b>.'} },
  overchart:   { name:'Overchart',       cost:1, type:'Skill',  rarity:'rare',     art:'📐', hue:'#f2e3b8', target:true, doubleChart:true, text:'<b>Double</b> the target’s <b>Charted</b>. Draw <b>1</b>.', draw:1, up:{draw:2, text:'<b>Double</b> the target’s <b>Charted</b>. Draw <b>2</b>.'} },
  calm_eye:    { name:'Eye of the Calm', cost:2, type:'Power',  rarity:'rare',     art:'👁️', hue:'#d7f0e6', power:'calm', text:'<b>Power:</b> gain <b>1 extra Energy</b> each turn.', up:{cost:1, text:'<b>Power:</b> gain <b>1 extra Energy</b> each turn.'} },
};
export const STARTER_DECK = ['gust_jab','gust_jab','gust_jab','gust_jab','canvas_guard','canvas_guard','canvas_guard','canvas_guard','chart_beast','tailwind'];
export const REWARD_POOL = Object.keys(CARDS).filter((id) => !STARTER_DECK.includes(id) || id === 'chart_beast');

/** A live card instance: definition id + whether it was upgraded at a rest. */
export const makeCard = (id, upgraded = false) => ({ id, upgraded });
export function cardDef(card) {
  const base = CARDS[card.id];
  return card.upgraded ? { ...base, ...base.up, name: base.name + '+' } : base;
}
export const RARITY_PRICE = { common: 45, uncommon: 75, rare: 130 };
