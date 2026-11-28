# lullock-20261129

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Petrussilvesterlaia/lullock-20261129/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Petrussilvesterlaia/lullock-20261129/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a slow bedtime puzzle: one session, one ring, seven lights. Turn the ring slowly — drag it with the mouse, or nudge it with the arrow keys (or A / D) — until each waking light meets its star and comes home. As the lights settle, the night grows darker and the sound grows quieter, until the last light is home and the session closes on three slow breaths: breathe in, breathe out, three times. Then the sky is quiet, and the night says goodnight. There is no score, no timer, no fail state, and nothing fast. The whole point is winding down.

## Run it

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080 in desktop Chrome
```

Serve the `game/` folder with any static server and open `index.html` in desktop Chrome. It runs fully offline: every picture is drawn and every sound is synthesised from files inside `game/`, and it makes no network request at all.

## Controls

- Drag the ring, or hold ← / → (or A / D), to turn it slowly.
- M — sound on / off.
- R — begin another night.

## Screenshots

`?shot=start|play|end&seed=1` opens the game standing in one of its three moments: first light, the night half dimmed, or the closing breath. The same seed always paints the same night.

---

<sub>Entered on [make.fun](https://make.fun/?ref=dr95t7s8&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
