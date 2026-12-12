// Sky-beasts of the Ashen Atlas, each with a readable intent pattern: the
// player always sees the next move (attack number, defend, buff, debuff)
// before committing energy, so every turn is a planning problem.
// Intent kinds: attack (dmg x hits), defend (block), buff (+strength),
// gale / exposed (debuff the player), summon handled by the boss pattern.
export const ENEMIES = {
  soot_moth:   { name:'Soot Moth',       kind:'moth',  hp:[20,25], pattern:[{k:'attack',d:6},{k:'attack',d:4,hits:2},{k:'gale',n:1}] },
  gale_eel:    { name:'Gale Eel',        kind:'eel',   hp:[24,30], pattern:[{k:'attack',d:8},{k:'defend',n:8},{k:'attack',d:10}] },
  ballast_crab:{ name:'Ballast Crab',    kind:'crab',  hp:[32,38], pattern:[{k:'defend',n:11},{k:'attack',d:9},{k:'attack',d:12}] },
  cinder_wisp: { name:'Cinder Wisp',     kind:'wisp',  hp:[18,22], pattern:[{k:'attack',d:6},{k:'buff',n:2},{k:'attack',d:8}] },
  chart_golem: { name:'Chart Golem',     kind:'golem', hp:[42,50], pattern:[{k:'attack',d:11},{k:'defend',n:12},{k:'attack',d:7,hits:2}] },
  storm_roc:   { name:'Storm Roc',       kind:'roc',   hp:[36,44], pattern:[{k:'attack',d:10},{k:'exposed',n:1},{k:'attack',d:14}] },
  ash_harpy:   { name:'Ash Harpy',       kind:'harpy', hp:[27,34], pattern:[{k:'attack',d:4,hits:3},{k:'gale',n:2},{k:'attack',d:11}] },
  elite_sentinel:{ name:'Lantern Sentinel', kind:'sentinel', hp:[68,76], elite:true,
    pattern:[{k:'attack',d:12},{k:'defend',n:14},{k:'buff',n:2},{k:'attack',d:8,hits:2}] },
  elite_leviathan_pup:{ name:'Sky-Leviathan Pup', kind:'eel', hp:[62,72], elite:true,
    pattern:[{k:'exposed',n:2},{k:'attack',d:15},{k:'attack',d:7,hits:2}] },
  boss_atlas_eater:{ name:'THE ATLAS-EATER', kind:'boss', hp:[145,145], boss:true,
    pattern:[{k:'attack',d:13},{k:'defend',n:18},{k:'attack',d:8,hits:2},{k:'buff',n:2},{k:'attack',d:19}] },
};
export const NORMAL_ENCOUNTERS = [
  ['soot_moth'], ['gale_eel'], ['cinder_wisp','soot_moth'], ['ballast_crab'],
  ['ash_harpy'], ['gale_eel','cinder_wisp'], ['chart_golem'], ['storm_roc'],
  ['soot_moth','soot_moth','cinder_wisp'], ['ash_harpy','gale_eel'],
];
export const ELITE_ENCOUNTERS = [['elite_sentinel'], ['elite_leviathan_pup']];

export function intentLabel(intent, strength = 0) {
  switch (intent.k) {
    case 'attack': {
      const d = intent.d + strength;
      return `⚔ Attack ${d}${intent.hits > 1 ? ' ×' + intent.hits : ''}`;
    }
    case 'defend': return `🛡 Defend ${intent.n}`;
    case 'buff': return `✦ Buff +${intent.n} Strength`;
    case 'gale': return `🍃 Gale ${intent.n} on you`;
    case 'exposed': return `◎ Expose you ${intent.n}`;
    default: return intent.k;
  }
}
export const intentIsAttack = (i) => i.k === 'attack';
