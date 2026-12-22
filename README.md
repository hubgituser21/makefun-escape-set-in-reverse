# makefun-escape-set-in-reverse

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/hubgituser21/makefun-escape-set-in-reverse/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/hubgituser21/makefun-escape-set-in-reverse/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

## SET IN REVERSE — *the type is set backwards. So is the way out.*

![SET IN REVERSE cover](screenshots/01-cover.jpg)

An original one-room escape game in a letterpress composing room: **Percetakan Sinar Timbal, Semarang, 1958**, on the night before its newspaper's last edition. The door has locked itself, and at midnight the press runs on its own. Pak Darmo, the old foreman, talks to you down the speaking tube, and he remembers everything you do.

The clue has been on the wall since you walked in: a line of lead type in a composing stick, set backwards as type always is. Read it in the printer's mirror, pull a proof on the iron hand press, and work out the one word that opens the door.

### How to play

- **Mouse**: click anything in the room. Labels show the verb (LOOK, OPEN, UNLOCK, ENTER, PULL, TURN…).
- **Inventory**: click an item (or press **1–6**) to hold it, then click something in the room to use it. Click a second item while holding one to combine them.
- **Keypad**: type digits, Enter to try. **Letter dial**: ←/→ pick a ring, ↑/↓ or type a letter, Enter to try the handle.
- **H** takes a hint. Hints only unlock once you are stuck (45 s without progress, or 3 wrong tries), and each one costs 0:30 off the deadline. **J** opens the foreman's journal, **L** toggles labels, **M** mutes, **A/B** do the suggested next move, **Esc** closes or lets go.

### What's in the room

- **3 chained locks**: a padlock on the type-case drawer, a 4-digit keypad on the paper safe, and a 5-ring letter dial on the door.
- **9 puzzles** in a chain you can reason out, **10 items**, **21 hotspots**, **4 endings**, a foreman who reacts to what you did, 4 hidden journal pages, and tiered hints.
- **Seeded nights**: every game draws its own safe code and door word (140,000 combinations).
- **Every room proven to open**: `node tools/prove-rooms.mjs` runs the game's own modules, searches the fewest moves out (16), then plays all 140,000 rooms reading the answers only from the wall and the proof, and checks that the traps (a wrong code, the word dialled forwards) hold. It caught a palindrome door word, since replaced.
- **Moves and marks**: the panel counts your moves against the fewest; the ending card scores four marks of a compositor and replays what Pak Darmo remembers of your night.
- **A page of newsprint**: the screen is laid out as the paper's last edition and the room is its press photograph. The room is painted flat, then printed by one hand-written WebGL pass (`game/src/print-look.js`): ink outlines, a cool and a warm ink chosen by lamplight, one spot red, a halftone screen, colour slightly off register. Signs and type are inked on top so they stay sharp.
- **The ink follows the night**: teal at first, green when you lean in to the safe, red once two locks are open or midnight is near, gold when the door opens on the dawn.
- Everything is drawn and synthesised by code: no image, sound or font files, no libraries, no network.

## Run it

```sh
node serve.ts        # then open http://127.0.0.1:8080/
# hand-in, as the grader runs it:
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are rendered by the game itself (`?shot=cover|keypad|proof|end&seed=1958`) in headless Edge: `node tools/edge-cdp.mjs shots`. `node tools/edge-cdp.mjs playtest` plays the room start to finish.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
