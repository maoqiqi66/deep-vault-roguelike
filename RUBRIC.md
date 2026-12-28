# Agent playtest plan & rubric (100 pts)
Setup: serve reference/ over http, open index.html. Default seed 20261228.
1. Movement & walls (10): WASD/arrows move @; walls block; blocked move costs no turn (turn counter unchanged).
2. Procedural dungeon (15): rooms+corridors differ per seed (change seed, New run); same seed reproduces identical layout; stairs > always reachable.
3. FOV (10): only lit radius visible; explored tiles stay dimly remembered; enemies/items appear only when lit.
4. Combat (15): bump enemy to attack, log shows damage, enemy HP bar drops; adjacent enemy hits back each turn; archer shoots at range (floor 3+); death screen locks input, R restarts.
5. Loot & progression (15): gold/potion/weapon/armor pickup via walking over; better gear auto-equips with log; Q heals (refused at full HP); kills grant XP, level-up raises max HP.
6. Descent & scaling (15): > on stairs descends; enemy count/strength rises per floor; traps (^) damage once; boss Vault Warden on floors 5 and 10.
7. Win condition (10): killing floor-10 Warden shows YOU WIN.
8. Determinism/tests (10): `node tests/test.mjs` prints 19 passed, exit 0.
Pass bar: >=80 with no zero in items 1,2,4,8.
