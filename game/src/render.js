// Rendering: the whole screen is rebuilt from state after every action, so
// what you see is always exactly what the rules say. Cards, intents, energy
// and pile counts are deliberately oversized — legible at a glance, and in a
// shrunken screenshot.
import { G } from './state.js';
import { cardDef, CARDS } from './cards.js';
import { RELICS } from './relics.js';
import { intentLabel, intentIsAttack } from './enemies.js';
import { NODE_ICON, NODE_LABEL, availableNodes } from './map.js';
import { heroFigure, beastFigure } from './art.js';
import { fx } from './combat.js';
import { isMuted } from './audio.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));

export function cardHtml(card, attrs = '', extraCls = '') {
  const d = cardDef(card);
  return `<button class="card ${d.rarity} ${extraCls}" ${attrs} title="${esc(d.name)} — ${d.type}">
    <span class="cost">${d.cost}</span>
    <div class="cname">${esc(d.name)}</div>
    <div class="art" style="background:linear-gradient(150deg,${d.hue},#fff8e6)">${d.art}</div>
    <div class="ctype">${d.type} · ${d.rarity}</div>
    <div class="ctext">${d.text}</div>
  </button>`;
}

function topbar() {
  const relics = G.relics.map((id) =>
    `<span class="relic" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join('');
  return `<div class="topbar">
    <div class="logo">ASHEN ATLAS<small>STORM-CARTOGRAPHER DECKBUILDER</small></div>
    <span class="stat">❤️ HP <b>${G.hp}/${G.maxHp}</b></span>
    <span class="stat">🪙 Gold <b>${G.gold}</b></span>
    <span class="stat">🗺️ Floor <b>${Math.max(1, G.floor)}/9</b></span>
    <button class="stat" data-action="deck" style="color:#f5ecd7">🃏 Deck <b>${G.deck.length}</b> cards</button>
    <span class="stat" title="Run seed">Seed <b>${G.seed}</b></span>
    <div class="relics">${relics}</div>
    <button class="stat" data-action="mute" style="color:#f5ecd7">${isMuted() ? '🔇 M' : '🔊 M'}</button>
  </div>`;
}

function chipsFor(e) {
  const c = [];
  if (e.block > 0) c.push(`<span class="chip block">🛡 Block ${e.block}</span>`);
  if (e.charted > 0) c.push(`<span class="chip charted">🧭 Charted ${e.charted}</span>`);
  if (e.ember > 0) c.push(`<span class="chip ember">🔥 Ember ${e.ember}</span>`);
  if (e.exposed > 0) c.push(`<span class="chip exposed">◎ Exposed ${e.exposed}</span>`);
  if (e.gale > 0) c.push(`<span class="chip gale">🍃 Gale ${e.gale}</span>`);
  if (e.strength > 0) c.push(`<span class="chip strength">✦ Strength +${e.strength}</span>`);
  return c.join('');
}

function floaters(who) {
  return fx.filter((f) => f.who === who)
    .map((f, i) => `<div class="floatnum ${f.cls}" style="left:${38 + i * 14}%;top:6%">${esc(f.text)}</div>`).join('');
}

function combatHtml() {
  const c = G.combat;
  const sel = c.selected >= 0 ? cardDef(c.hand[c.selected]) : null;
  const foes = c.enemies.filter((e) => e.hp > 0).map((e) => `
    <div class="foe ${e.boss ? 'bossfoe' : ''} ${sel && sel.target ? 'targetable' : ''}" data-action="target" data-uid="${e.uid}">
      ${floaters('foe' + e.uid)}
      <div class="intent ${intentIsAttack(e.intent) ? '' : 'calm'}">${intentLabel(e.intent, e.strength)}</div>
      <div class="figure">${beastFigure(e.kind, e.boss ? 265 : 205)}</div>
      <div class="name">${esc(e.name)}${e.elite ? ' 💀' : ''}</div>
      <div class="hpbar"><div class="hpfill" style="width:${(e.hp / e.maxHp) * 100}%"></div><span>${e.hp} / ${e.maxHp} HP</span></div>
      <div class="chips">${chipsFor(e)}</div>
    </div>`).join('');
  const heroChips = [
    c.block > 0 ? `<span class="chip block">🛡 Block ${c.block}</span>` : '',
    c.player.gale > 0 ? `<span class="chip gale">🍃 Gale ${c.player.gale}</span>` : '',
    c.player.exposed > 0 ? `<span class="chip exposed">◎ Exposed ${c.player.exposed}</span>` : '',
    c.powers.lantern ? `<span class="chip charted">🏮 Lantern +${c.powers.lantern} Block/turn</span>` : '',
    c.powers.master ? `<span class="chip charted">🗺️ Attacks Chart</span>` : '',
    c.powers.calm ? `<span class="chip gale">👁️ +1 Energy/turn</span>` : '',
  ].join('');
  const hand = c.hand.map((card, i) => {
    const d = cardDef(card);
    return cardHtml(card, `data-action="card" data-i="${i}"`,
      `${i === c.selected ? 'selected' : ''} ${d.cost > c.energy ? 'unaffordable' : ''}`)
      .replace('</button>', `<span class="key">${i + 1}</span></button>`);
  }).join('');
  const incoming = c.enemies.filter((e) => e.hp > 0 && intentIsAttack(e.intent))
    .reduce((sum, e) => sum + (e.intent.d + e.strength) * (e.intent.hits || 1), 0);
  return `<div class="arena">
      <div class="isle" style="left:2%"></div><div class="isle" style="right:2%"></div>
      <div class="log">${G.log.map((l) => `<div>${esc(l)}</div>`).join('')}</div>
      <div class="banner">${sel ? `🎯 Choose a target for <b>${esc(sel.name)}</b> — click a beast (Esc cancels)`
        : `⚔ Turn ${c.turn} · Incoming damage <b>${incoming}</b> · your Block <b>${c.block}</b>`}</div>
      <div class="hero">${floaters('hero')}
        <div class="figure">${heroFigure(195)}</div>
        <div class="name">You — Storm-Cartographer</div>
        <div class="hpbar"><div class="hpfill" style="width:${(G.hp / G.maxHp) * 100}%"></div><span>${G.hp} / ${G.maxHp} HP</span></div>
        <div class="chips">${heroChips}</div>
      </div>
      <div class="foes">${foes}</div>
    </div>
    <div class="handbar">
      <div class="pile"><div class="stack">🃏</div><label>DECK<br><b>${c.drawPile.length}</b> to draw</label></div>
      <div class="energy"><div class="orb"><div><b>${c.energy}/${c.maxEnergy}</b><br><small>ENERGY</small></div></div><label>⚡ ENERGY</label></div>
      <div class="hand">${hand || '<div class="subtitle">Hand empty — end the turn.</div>'}</div>
      <div class="pile discard"><div class="stack">♻</div><label>DISCARD<br><b>${c.discardPile.length}</b> · ✦${c.exhaustPile.length}</label></div>
      <button class="endturn" data-action="endturn">END<br>TURN<small>Enter ⏎</small></button>
    </div>`;
}

function mapHtml() {
  const avail = new Set(availableNodes(G));
  const lines = G.map.nodes.flatMap((n) => n.next.map((id) => {
    const m = G.map.byId[id];
    const hot = avail.has(id) && (G.atNode === n.id || !G.atNode);
    return `<line x1="${n.x}%" y1="${n.y}%" x2="${m.x}%" y2="${m.y}%"
      stroke="${hot ? '#ffd166' : 'rgba(200,220,210,.35)'}" stroke-width="${hot ? 3.4 : 2}" stroke-dasharray="7 6"/>`;
  })).join('');
  const nodes = G.map.nodes.map((n) => `
    <button class="node ${n.type === 'boss' ? 'boss' : ''} ${avail.has(n.id) ? 'avail' : ''} ${n.done ? 'done' : ''} ${G.atNode === n.id ? 'here' : ''}"
      style="left:${n.x}%;top:${n.y}%" ${avail.has(n.id) ? `data-action="node" data-id="${n.id}"` : 'disabled'}
      title="${NODE_LABEL[n.type]}">${NODE_ICON[n.type]}<small>${NODE_LABEL[n.type]}</small></button>`).join('');
  return `<div class="mapwrap">
    <svg class="lines">${lines}</svg>
    <div class="maphead"><h2>🗺️ MAP OF ROOMS</h2>
      <p>Chart your route to the Atlas-Eater. Glowing rooms are reachable — every road is a choice.</p></div>
    ${nodes}
    <div class="legend"><span>⚔ Battle</span><span>💀 Elite (relic!)</span><span>🔥 Rest</span>
      <span>🪙 Shop</span><span>❓ Event</span><span>🐉 BOSS — ends the run</span></div>
  </div>`;
}

function rewardHtml() {
  const r = G.reward;
  return `<div class="panel">
    <h1 class="title" style="font-size:52px">🏆 VICTORY!</h1>
    <p class="subtitle">Spoils: <b style="color:var(--gold)">+${r.gold} gold</b>${r.relic ? ` · Relic: <b style="color:var(--gold)">${RELICS[r.relic].icon} ${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}` : ''}
      <br>Choose <b>1 card</b> to add to your deck (${G.deck.length} cards), or skip to stay lean.</p>
    <div class="rewardcards">${r.cards.map((id) => cardHtml({ id, upgraded: false }, `data-action="reward" data-id="${id}"`)).join('')}</div>
    <button class="ghostbtn" data-action="reward" data-id="">Skip — keep the deck lean</button>
  </div>`;
}

function restHtml() {
  const upgradable = G.deck.map((c, i) => ({ c, i })).filter(({ c }) => !c.upgraded);
  return `<div class="panel">
    <h1 class="title" style="font-size:52px">🔥 REST SITE</h1>
    <p class="subtitle">A lantern, a kettle, a quiet isle. HP ${G.hp}/${G.maxHp}. Choose one:</p>
    <div class="choices">
      <button class="choice" data-action="rest-heal"><div class="ic">🛌</div><h3>Rest</h3>
        <p>Heal <b>${Math.round(G.maxHp * 0.3)} HP</b> (30% of max).</p></button>
      <button class="choice" data-action="rest-upgrade-menu"><div class="ic">🔨</div><h3>Forge a Chart</h3>
        <p>Upgrade one card in your deck, permanently.</p></button>
    </div>
    <div id="upgrade-list" style="display:none;max-width:1100px">
      <p class="subtitle" style="margin-bottom:10px">Pick a card to upgrade:</p>
      <div class="deckgrid" style="justify-content:center">${upgradable.map(({ c, i }) =>
        cardHtml(c, `data-action="rest-upgrade" data-i="${i}"`)).join('') || '<p class="subtitle">Every card is already upgraded.</p>'}</div>
    </div>
  </div>`;
}

function shopHtml() {
  const s = G.shop;
  return `<div class="panel" style="justify-content:flex-start;padding-top:26px;overflow:auto">
    <h1 class="title" style="font-size:48px">🪙 THE DRIFTING SHOP</h1>
    <p class="subtitle">You have <b style="color:var(--gold)">${G.gold} gold</b>. Cards join your deck at once.</p>
    <div class="shoprow">${s.cards.map((item, i) => `
      <div style="text-align:center" class="${item.sold ? 'soldout' : ''}">
        ${cardHtml({ id: item.id, upgraded: false }, `data-action="buy-card" data-i="${i}"`)}
        <div class="price">🪙 ${item.price} gold</div></div>`).join('')}
      ${s.relic ? `<button class="choice ${s.relic.sold ? 'soldout' : ''}" data-action="buy-relic" style="width:250px">
        <div class="ic">${RELICS[s.relic.id].icon}</div><h3>${esc(RELICS[s.relic.id].name)}</h3>
        <p>${esc(RELICS[s.relic.id].text)}</p><div class="price">🪙 ${s.relic.price} gold</div></button>` : ''}
    </div>
    <div class="choices">
      <button class="choice ${s.healed ? 'soldout' : ''}" data-action="buy-heal" style="width:270px;padding:14px">
        <h3>🩹 Patch Up</h3><p>Heal 25 HP</p><div class="price">🪙 ${s.healPrice}</div></button>
      <button class="choice ${s.removed ? 'soldout' : ''}" data-action="remove-menu" style="width:270px;padding:14px">
        <h3>🔥 Burn a Card</h3><p>Remove one card from your deck</p><div class="price">🪙 ${s.removePrice}</div></button>
      <button class="bigbtn" data-action="leave-shop">Leave Shop →</button>
    </div>
    <div id="remove-list" style="display:none;max-width:1100px">
      <p class="subtitle" style="margin-bottom:10px">Pick a card to burn:</p>
      <div class="deckgrid" style="justify-content:center">${G.deck.map((c, i) =>
        cardHtml(c, `data-action="buy-remove" data-i="${i}"`)).join('')}</div>
    </div>
  </div>`;
}

function eventHtml() {
  const e = G.event;
  return `<div class="panel">
    <div style="font-size:76px">${e.icon}</div>
    <h1 class="title" style="font-size:46px">${esc(e.title)}</h1>
    <p class="subtitle">${esc(e.text)}</p>
    <div class="choices">${e.choices.map((ch, i) =>
      `<button class="choice" data-action="event" data-i="${i}"><p style="font-size:19px">${esc(ch.label)}</p></button>`).join('')}</div>
  </div>`;
}

function endHtml(won) {
  return `<div class="panel">
    <div style="font-size:90px">${won ? '🐉💥' : '🌫️'}</div>
    <h1 class="title" style="font-size:60px">${won ? 'THE ATLAS IS YOURS!' : 'LOST IN THE ASH'}</h1>
    <p class="subtitle">${won
      ? 'The Atlas-Eater bursts into a thousand blank pages. You chart the last route home — every road in the sky is yours.'
      : 'Your charts scatter on the wind. But a cartographer always redraws: the atlas remembers seed ' + G.seed + '.'}
      <br><br>Floor reached <b>${G.floor}/9</b> · Battles won <b>${G.stats.battles}</b> ·
      Cards played <b>${G.stats.cardsPlayed}</b> · Damage dealt <b>${G.stats.damageDealt}</b> ·
      Deck <b>${G.deck.length}</b> cards · Relics <b>${G.relics.length}</b></p>
    <button class="bigbtn" data-action="newrun">🗺️ Chart a New Run</button>
    <button class="ghostbtn" data-action="title">Title Screen</button>
  </div>`;
}

export function titleHtml() {
  return `<div class="panel">
    <div style="display:flex;gap:30px;align-items:center">
      <div>${heroFigure(215)}</div>
      <div>${beastFigure('boss', 240)}</div>
    </div>
    <h1 class="title">ASHEN ATLAS</h1>
    <p class="subtitle">A roguelike deckbuilder. You are the storm-cartographer: <b>Chart</b> the sky-beasts,
      spend the chart, and climb the branching map of rooms to the Atlas-Eater.</p>
    <div class="howto">
      <div><b>🧭 Chart → Detonate</b>Mark beasts with Charted, then cash it in with Spend the Chart. Block becomes damage; discards become energy.</div>
      <div><b>⚔ Read the Intents</b>Every beast shows its next move — Attack 12, Defend, Buff. Spend your 3 Energy to answer it.</div>
      <div><b>🗺️ Choose the Road</b>Battles, elites, rests, shops and events branch upward. Greed or safety — then the BOSS ends the run.</div>
    </div>
    <button class="bigbtn" data-action="newrun">▶ Start the Run</button>
    <p class="subtitle" style="font-size:15.5px">Mouse or keys 1–9 to play cards · Enter ends turn · D deck · M mute · fully offline</p>
  </div>`;
}

export function render() {
  const app = document.getElementById('app');
  if (!G) { app.innerHTML = `<div class="stage">${titleHtml()}</div>`; return; }
  const screens = { combat: combatHtml, map: mapHtml, reward: rewardHtml, rest: restHtml,
                    shop: shopHtml, event: eventHtml,
                    victory: () => endHtml(true), defeat: () => endHtml(false) };
  let html = topbar() + `<div class="stage">${(screens[G.screen] || mapHtml)()}</div>`;
  if (G.toast) html += `<div class="toast">${esc(G.toast)}</div>`;
  if (G.showDeck) {
    html += `<div class="deckview"><h2>🃏 YOUR DECK — ${G.deck.length} cards
      <button class="ghostbtn" data-action="deck" style="float:right">Close (D)</button></h2>
      <div class="deckgrid">${G.deck.map((c) => cardHtml(c)).join('')}</div></div>`;
  }
  app.innerHTML = html;
}
export { CARDS };
