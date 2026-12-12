// Entry point: wires clicks and keys to the run/combat actions, re-renders
// after every action, and honours ?seed= and ?shot= for reproducible runs
// and screenshots. No network, no libraries — just the modules beside it.
import { G, newRun } from './state.js';
import { render } from './render.js';
import { playCard, endTurn, clearFx } from './combat.js';
import { enterNode, restHeal, restUpgrade, buyCard, buyRelic, buyHeal, buyRemove, chooseEvent } from './run.js';
import { takeReward } from './combat.js';
import { backdropSvg } from './art.js';
import { toggleMute, sfx } from './audio.js';
import { setupShot } from './shots.js';
import { cardDef } from './cards.js';

document.getElementById('bg').innerHTML = backdropSvg();
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 900000 + 100000);

let toastTimer = null;
function update() {
  render();
  if (G && G.toast) {
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { if (G) { G.toast = null; render(); } }, 3400);
  }
  // Floating damage numbers fade themselves; repaint once they are gone.
  setTimeout(() => { clearFx(); if (G && G.screen === 'combat') render(); }, 1150);
}

function startRun() {
  newRun(params.get('seed') ? seed : Math.floor(Math.random() * 900000 + 100000));
  sfx('step');
  update();
}

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const a = el.dataset.action;
  if (a === 'newrun') return startRun();
  if (a === 'title') { location.search = ''; return; }
  if (!G) return;
  switch (a) {
    case 'mute': toggleMute(); break;
    case 'deck': G.showDeck = !G.showDeck; break;
    case 'node': enterNode(el.dataset.id); break;
    case 'card': {
      const i = Number(el.dataset.i);
      const def = cardDef(G.combat.hand[i]);
      if (def.target) { G.combat.selected = G.combat.selected === i ? -1 : i; sfx('card'); }
      else playCard(i);
      break;
    }
    case 'target': {
      const c = G.combat;
      if (c && c.selected >= 0) playCard(c.selected, Number(el.dataset.uid));
      break;
    }
    case 'endturn': endTurn(); break;
    case 'reward': takeReward(el.dataset.id || null); sfx('gold'); break;
    case 'rest-heal': restHeal(); break;
    case 'rest-upgrade-menu': {
      update();
      const list = document.getElementById('upgrade-list');
      if (list) list.style.display = 'block';
      return;
    }
    case 'rest-upgrade': restUpgrade(Number(el.dataset.i)); break;
    case 'buy-card': buyCard(Number(el.dataset.i)); break;
    case 'buy-relic': buyRelic(); break;
    case 'buy-heal': buyHeal(); break;
    case 'remove-menu': {
      update();
      const list = document.getElementById('remove-list');
      if (list) list.style.display = 'block';
      return;
    }
    case 'buy-remove': buyRemove(Number(el.dataset.i)); break;
    case 'leave-shop': G.shop = null; G.screen = 'map'; break;
    case 'event': chooseEvent(Number(el.dataset.i)); break;
  }
  update();
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'm' || ev.key === 'M') { toggleMute(); update(); return; }
  if (!G) { if (ev.key === 'Enter' || ev.key === ' ') startRun(); return; }
  if (ev.key === 'd' || ev.key === 'D') { G.showDeck = !G.showDeck; update(); return; }
  if (G.screen !== 'combat') return;
  const c = G.combat;
  if (ev.key === 'Enter') { endTurn(); update(); return; }
  if (ev.key === 'Escape') { c.selected = -1; update(); return; }
  const n = Number(ev.key);
  if (n >= 1 && n <= c.hand.length) {
    const def = cardDef(c.hand[n - 1]);
    if (def.target) {
      // Keyboard targeting: first living beast, or cycle with repeated presses.
      const alive = c.enemies.filter((e) => e.hp > 0);
      if (c.selected === n - 1 && alive.length) playCard(n - 1, alive[0].uid);
      else c.selected = n - 1;
    } else playCard(n - 1);
    update();
  }
});

const shot = params.get('shot');
if (shot) setupShot(shot, seed);
update();

// Exposed for automated play-testing in a headless browser.
window.AA = { get G() { return G; }, newRun, enterNode, playCard, endTurn, takeReward, update };
