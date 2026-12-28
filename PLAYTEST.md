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
