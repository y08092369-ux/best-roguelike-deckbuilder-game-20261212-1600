# best-roguelike-deckbuilder-game-20261212-1600

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/y08092369-ux/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/y08092369-ux/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**ASHEN ATLAS** — a complete, original roguelike deckbuilder that plays offline in a desktop browser. You are a storm-cartographer climbing a branching map of rooms (battles, elites, rests, shops, events, and the Atlas-Eater boss) with a deck you build card by card.

- **Chart → Detonate:** mark sky-beasts with *Charted*, then cash the chart in for burst damage; bank Canvas Block and throw it back; cycle draw/discard for energy. 25 cards, three rarities, upgrades at rest sites.
- **Readable intents:** every beast shows its next move — ⚔ Attack 12, 🛡 Defend, ✦ Buff — before you spend your 3 Energy, with a banner totalling incoming damage vs your Block.
- **Full run loop:** 9-floor branching map, hand/deck/discard/exhaust piles with counts, statuses (Charted, Ember, Exposed, Gale), card rewards (choose 1 of 3), 8 relics, gold, shop (buy/heal/burn a card), events, elite fights, boss, victory/defeat screens, seeded runs (`?seed=`).
- **Feel:** floating damage numbers, hit shake, card hover/selected lift, synthesized WebAudio effects (M to mute), keyboard play (1–9, Enter, D, Esc) plus mouse.
- Original names, SVG beasts and art drawn in code; no libraries, no network requests, no external assets.

## Run it

```sh
# Play: open game/index.html in a desktop browser (fully offline), or serve it:
python3 -m http.server --directory game 8080   # then http://localhost:8080
# Hand-in build (Node 22): copies game/ + screenshots/ and writes dossier.json
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=91r4zkwd&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
