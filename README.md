# Deep Vault — Roguelike Dungeon (ClawHunt #16310)

Browser-native Canvas roguelike, zero dependencies. Descend 10 procedurally
generated floors, fight turn-based battles, loot gear, slay the floor-10
Vault Warden to win. Death is permanent; every run is reproducible from its seed.

## Play
Open `reference/index.html` via any static server (ES modules need http):
`cd reference && python3 -m http.server 8000` then visit http://localhost:8000
Controls: WASD/arrows move & bump-attack, Q potion, > descend, . wait, R new run. Touch pad included.

## Test
`node tests/test.mjs` — 19 executable acceptance checks (determinism,
connectivity, combat, FOV, loot, boss, death), exit code 0 = all pass.

## Layout
- `REQUIREMENTS.md` original brief as received
- `starter/` minimal starting skeleton given to the solver
- `reference/` complete playable reference build (core.js = pure logic, main.js = Canvas UI)
- `tests/test.mjs` executable acceptance tests
- `RUBRIC.md` agent playtest plan + scoring rubric
- `SOURCE-LICENSE.md` provenance & license
- `DESIGN-LOG.md` design iterations / AI development trace
