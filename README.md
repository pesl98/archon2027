# Riftbound

A two-player tactics game set above the mountain passes. Lead Tide or Ember across a 7×7 board, seize three shrines and fight real-time duels for contested ground.

**Play offline** — [Download index.html](https://github.com/pesl98/archon2027/raw/refs/heads/main/index.html) and open it in a modern browser. All artwork, game logic and synthesized audio live in that file. No build, server or network connection required.

The opening match is against the computer. Choose **New game → 2 players** for a shared keyboard match. Sound starts after the first click or tap.

## First moves

Select the horned Bastion in the second row on the left. Move two squares right to take the upper shrine. Ember can challenge you immediately. Keep moving during the duel and hold fire to aim automatically.

| Side | Move | Fire | Dash |
| --- | --- | --- | --- |
| Tide | WASD | F | G |
| Ember | Arrow keys | K | L |
| Touch (solo) | Drag inside the arena | Hold Fire | Tap Dash while moving |

Press Escape to pause or resume. Dash evades incoming shots briefly and recharges in two seconds.

## Rules

Move in a straight line in any of eight directions. Units block movement. Enter a rival's tile to start a duel. The winner occupies the tile and heals. After 30 seconds the highest remaining health percentage wins, with ties going to the defender.

Each occupied shrine scores one point after Ember's turn. Reach ten points with a lead or eliminate all rival units.

| Unit | Range | Health | Duel style |
| --- | ---: | ---: | --- |
| Bastion | 2 | 140 | Three-way spread, strongest up close |
| Seer | 3 | 100 | Fast, heavy single shots |
| Swift | 4 | 80 | High mobility and rapid fire |
| Regent | 2 | 120 | Paired shots |

Run `node test.cjs` for offline game-logic checks. These use stand-ins for browser APIs and do not test graphics or audio playback.
