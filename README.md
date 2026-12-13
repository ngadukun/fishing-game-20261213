# fishing-game-20261213

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/ngadukun/fishing-game-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/ngadukun/fishing-game-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**First Light at Mirrorfen** — one dawn shift on a misty fen lake. Cast to
three spots that fish differently (the Reed Shallows, the Sunken Log, the
deep Bell Hole), read the bobber's nibbles before the plunge, then fight
the catch: hold to reel, ease off when it surges, lean with its run or the
line snaps. Every fish is logged in the day book with its weight and worth;
sell the creel at the tackle stall, restock bait, and upgrade your rod
before the sun clears the ridge. Eight original species, from the Copper
Minnow to the legendary Old Bell Carp. All art is painted in canvas code
and all sound is synthesised with WebAudio — no assets, no network.

## How to play

- **1 / 2 / 3** — choose a spot: Reed Shallows, Sunken Log, or the Bell Hole
- **Hold + release SPACE** (or mouse) — charge the cast, release into the green sweet water
- **Q** — cycle bait (Garden Worm, Singing Cricket, Glow Grub); **R** — reel in empty
- Watch the bobber: nibbles first… **SPACE / click** to strike on the plunge
- Hold to reel; **ease off during a surge** and lean **A / D** with the fish's run
- **B** — open the day book & tackle stall: **S** sell the creel, **C / G** buy bait, **U** upgrade the rod
- **M** — mute. A day runs 05:40–09:10; coins, bait and rod carry to the next dawn

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in a desktop browser
```

The game is static files under `game/` and plays fully offline. `main.ts`
(Node 22, standard library only) hands the entry in: it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=ngadukun&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
