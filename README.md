# Deep Vault — Roguelike Dungeon (ClawHunt #16310)

Browser-native Canvas roguelike, zero dependencies. Descend 30 procedurally
generated floors, fight turn-based battles, loot gear, slay the floor-30
Vault Warden to win. Death is permanent (the floor checkpoint is deleted
on death); every run is reproducible from its seed.

## Play
Open `reference/index.html` via any static server (ES modules need http):
`cd reference && python3 -m http.server 8000` then visit http://localhost:8000
Controls: tap/click the map — floor walks there, monster walks up and
attacks, chest walks up and opens, wall/dark walks to the explored edge;
WASD/arrows also move & bump-attack, Q potion, > descend, . wait,
Space dodge-roll, F open chest, G draw card, 1/2/3 job skills, R restart.
An objective bar above the map always names the next goal (fight, chest,
stairs, or nearest unexplored edge) with a paw marker and a go-to button;
the phone D-pad is hidden because tap-to-move replaces it.

## Runtime environment
Node >=18 (tests, via package.json type=module) and any modern browser
(Canvas + ES modules). No dependencies, no build step.

## Test
`node tests/test.mjs` — 94 executable acceptance checks (determinism,
connectivity, combat, FOV, loot, boss, death, gacha economy caps,
percentage defence, snipe line-of-sight, 18-room floors), exit code 0 = all pass.
`node tests/balance.mjs` — greedy-bot balance regression (3 seeds x 10 floors;
`MAX_FLOOR=30 MAX_TURNS=30000` for a full run).

## Layout
- `REQUIREMENTS.md` original brief as received
- `starter/` minimal starting skeleton given to the solver
- `reference/` complete playable reference build (core.js = pure logic, main.js = Canvas UI)
- `tests/test.mjs` executable acceptance tests
- `RUBRIC.md` agent playtest plan + scoring rubric
- `SOURCE-LICENSE.md` provenance & license
- `DESIGN-LOG.md` design iterations / AI development trace
- `PLAYTEST.md` real playtest record
- `LICENSE` MIT (incl. AI training/evaluation/rewriting)
- `review/` Gemini web review + DSH landing review
