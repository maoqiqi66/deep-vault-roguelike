# Playtest record (real run, 2026-12-28)
Environment: Node (core logic, same code as browser build), seed 20261228.
Method: scripted bot — BFS path to stairs, bump-attack adjacent enemies,
drink potion at HP<=12. This exercises movement, combat, loot, XP, descent.
Result: reached floor 2, level 3, 13 kills, 15 gold, died on floor 2 after
226 turns (HP 0/42, potions exhausted, still Rusty Dagger — no better weapon
dropped on that route). Difficulty is expert-leaning: a naive bot that never
retreats or kites dies early; human play with FOV caution and potion timing
goes further. Browser controls verified by code path (WASD/arrows/Q/>/./R,
touch pad); serve reference/ over http to play.

## Balance regression (2026-12-28, after DSH playtest)
Greedy bot (`node tests/balance.mjs`, clears rooms, draws/allocates/uses
skills): seed 20261228 and 42 die on floor 5, seed 7 reaches floor 11;
10 extra seeds: 9 reach floor 11, 1 dies on floor 9. Floor-5 boss fights
last 5-18 turns and land real damage through stacked defence (no more
1-damage boss). Full-run check seed 7 (MAX_FLOOR=30) wins on floor 30.
No idle farming: free draw/luck are once per floor and draws cap at
3 per floor, so waiting no longer makes the hero stronger.

## Tap-to-move check (2026-12-28, build 2150)
Headless Chromium at 412x915 touch viewport: start -> job draw -> confirm
shows the objective bar above the map (D-pad display:none); tapping the
map walked 4 turns to the explored edge; the go-to button explored until
a rat closed in, then relabelled to attack and landed a hit. Zero page
errors. Screenshot: review/fix2150-tutorial-mobile.png.
