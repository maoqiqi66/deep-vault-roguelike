# Design / AI development trace
- v0: brief parsed — expert roguelike, Canvas, full task package (starter +
  reference + executable tests + rubric), licence must allow AI training.
- v1: pure-logic core (core.js, no DOM) separated from Canvas UI (main.js)
  so the same code runs in browser and Node tests. Seeded mulberry32 RNG
  for reproducible runs; rooms + L-corridor chain guarantees connectivity.
- v2: BFS distance-field enemy pathfinding; raycast FOV with explored-memory;
  bump combat, ranged archer, traps, loot tiers, XP levels, boss every 5
  floors, win at floor 10. Free model (Onysoft qwen3-coder-480b, cost $0)
  consulted for an acceptance checklist; adopted connectivity/FOV/boss items,
  verified by the test suite rather than trusted.
- v3: 19 executable tests written against acceptance criteria; all pass.
  Playtest notes: default seed gives a fair floor 1; potions drop 25% on kill
  to soften expert difficulty; gear only auto-equips when strictly better.
