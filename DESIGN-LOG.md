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
- v3: 51 executable tests written against acceptance criteria; all pass.
  Playtest notes: default seed gives a fair floor 1; potions drop 25% on kill
  to soften expert difficulty; gear only auto-equips when strictly better.

- v4 (three-way review): Gemini web review (review/gemini-web-review.md) ->
  DSH landing review (review/dsh-review.md). Fixed: wall test now actually
  runs (was conditional, 20 assertions/19 run), archer LOS via Bresenham +
  FOV recomputed before enemy turn, seed 0 in UI, floor-30 descend cap,
  genFloor degenerate fallback + trap-loop cap, populate pick() guard,
  discarded-gear log wording, LICENSE/package.json/PLAYTEST.md added.
  Tests now 29 passed, 0 failed.

## 2026-12-28 owner expansion
30 floors (boss every 5, final Warden floor 30); 48 CN+global meme gacha cards
(N/R/SR/SSR/UR = 1/2/3/5/8 skill points, 10 shards/draw, shards from kills);
skill points freely allocated to ATK/DEF/HP/CRIT/SPEED/LUCK; luck shifts
rarity weights (off-banner job has pity). 7 starting jobs drawn from seed
(夜宵猎手/摸鱼高手/熬夜冠军/干饭大王/歪卡常客/嘴硬骑士/躺平勇士),
each 3 active skills (1/2/3, cooldowns) and a distinct normal-attack
projectile. Presentation: procedural pixel sprites, camera follow, particles,
floaters, shake, synthesized SFX, floor themes, equipment/build panels,
card-reveal modal, settlement overlay. 51 tests pass.

- v4 fine edition: 72x48 map + minimap, treasure chests, dodge-roll with
  afterimages/invulnerability, job-confirmation page, card draws apply a
  concrete stat effect immediately with full feedback (before/after,
  collection, pity, suggestion, in-modal allocation), 7 distinct job
  sprites, Cerberus/Demon Butler/Tuantuan bosses, story foreshadowing in
  monster/boss lines, Tuantuan guide with 100 non-repeating fourth-wall
  lines across 10 player-behaviour categories. 51 tests pass.

- v5 balance pass (DSH playtest review/dsh-playtest-2125.md, 75/100):
  free-draw and luck skills once per floor (luck now temporary +4/6 turns,
  free draw mints no shards), max 3 card draws per floor, player defence
  is percentage mitigation capped at 60%, kill/memory/treasure shard
  income cut (1+floor/10, +4 new memory only, 8), enemy HP/ATK and boss
  HP scale faster (boss 80+12F+1.5F^2 HP, 8+0.9F ATK), snipe limited to
  visible targets within 8 cells with line of sight and wakes the target,
  dodge invulnerability covers 2 enemy turns and rolls trigger traps,
  job-confirm/card numbers show true totals, death deletes the checkpoint,
  cat7/cat9 guide lines wired, 8/8 memory awakening, waking-up ending,
  route panel renamed to preview, generator guarantees 18 rooms.
  97 tests pass; balance bot in tests/balance.mjs.

- v6 tap-to-move + objective guide (playtester feedback: phone D-pad was
  unusable because it sits below the map, and finished areas gave no
  direction): D-pad hidden on phones; tapping floor/monster/chest/wall
  or darkness always produces visible movement or an explanation, with
  dotted route + destination ring; objective bar in-flow above the map
  (no fixed overlay) tracks a 4-step tutorial and always points at the
  next goal — adjacent monster, chest, stairs, or nearest exploration
  frontier — with paw marker and one-tap go-to button.

- v7 transparent bosses + per-floor briefing (owner + playtester
  feedback): the three detailed bosses (floor 10 cerberus, 20 demon
  butler, 30 Tuantuan) are true transparent cutouts standing on the
  map floor with a ground shadow — the rounded-badge square texture
  is gone from map, boss bar and victory portrait. Every floor 1-30
  now opens with an in-flow briefing card (what is new/dangerous +
  how to counter it, numbers mirroring the real spawn/trap rules;
  floor 3 explicitly states there is no frostbite trait — walking
  damage is spike traps / the new ranged archer), dismissible and
  re-openable via the "本层介绍" button, also logged to the chronicle.
  99 tests pass.

- v2026.12.28-2245: job draw truly random -- boot seed and every 开始/重新抽职业 click roll a fresh crypto seed (was fixed seed 20261228, same job every visit); seeded reproducibility kept for explicit seeds/tests. 100 tests pass.

- v2026.12.28-2305: job-confirm blank boxes fixed (owner 22:51 screenshot:
  skill boxes painted borders without text) -- confirm screen rebuilt as a
  fresh plain-text DOM subtree, portrait is a plain <img> of the approved
  C texture, skill icons are text badges, no canvas/gradient/innerHTML
  reuse. BGM added (owner spec): procedural Web Audio loops per zone
  (floors 1-10 / 11-20 / 21-30), boss track switches by fight phase
  (boss HP >66% / 33-66% / <33%: tempo 112/126/142, denser drums/arp);
  boss bar shows 阶段1/2/3, current BGM labelled next to the mute button,
  mute gates BGM too. 102 tests pass.
