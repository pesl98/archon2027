# Riftbound — The Eclipse War

A browser tactics game with a compiled C engine, 16 fantasy unit types, shifting light and real-time duels. Inspired by a C64 board screenshot. The pixel art, synthesized music, rules and combat tuning are original to this adaptation.

## Play

[Download the compiled game and source](https://github.com/pesl98/archon2027/archive/refs/heads/main.zip). Extract the ZIP and open **index.html** in a modern browser. Keep the web folder beside it. There is no server, installation, or build step for players.

Dawn moves first. Select the archer in the second column of the top row and move to the glowing ring in the middle of that row. In a two-player game, Dusk can immediately challenge it with the manticore in the eighth column.

Choose **New match** for either side against three CPU levels, shared-keyboard play or a CPU demonstration. Try Open ranks, Dawn outnumbered and Dawn’s last stand for alternate starting positions.

| Input | Move | Attack | Dash |
| --- | --- | --- | --- |
| Dawn | WASD | F | G |
| Dusk | Arrow keys | K | L |
| Gamepad | Left stick | A | B |
| Touch, solo | Drag | Hold Fire | Dash |

Select tiles with the mouse, a tap, arrows and Space, or a D-pad and A. Press Escape to cancel selection or open the guide. Gamepad support depends on the browser and controller mapping. If unavailable from disk, serve the folder on localhost. Click a control or press a key to unlock audio.

## Rules

- Capture all five power points simultaneously or eliminate the other army. A draw occurs at 400 turns or after 100 consecutive turns without combat.
- Walkers spend one step per orthogonal square. Fliers can cross units and move diagonally. Select a piece to inspect its speed on the board, health and attack.
- Light squares favour Dawn and dark squares favour Dusk. Coloured tiles cycle after each pair of turns. Terrain adds up to 35 temporary hit points in a duel. Surviving units return with at most their base health. They regain 3 HP per round or 12 on a power point.
- Attacks aim automatically. Close in with a knight or goblin. Take cover behind pillars against ranged opponents. Pillars periodically vanish. Dash to evade a hit. Sudden death starts after 30 seconds. Both units can fall.
- Each spell consumes a turn and can be used once while the wizard or sorceress lives. Heal restores a unit, Blink moves it to an empty ordinary tile, Exchange swaps two allies, Reverse inverts the light cycle, and Recall recruits a foot soldier beside the caster.
- Local matches are held in memory. Refreshing the page starts over.

## Build and test

The precompiled WebAssembly module is included. To rebuild with Zig 0.13 as the C compiler, use Make, Python 3 and Node.js 18+.

```sh
make -B
make test
```

The C files in engine implement legal moves, spells, AI, turn resolution, arena physics and damage. Arena simulation runs at 60 fixed steps per second. The browser handles drawing, controls and Web Audio. The build emits web/core.wasm and its byte-identical Base64 payload in web/core.js for offline loading. Run node test.cjs directly to test the checked-in binaries without a compiler. Tests exercise spell use, combat, board state and 144 deterministic CPU matches.
