# Agent playtest plan & rubric (100 pts)
Setup: serve reference/ over http, open index.html. Default seed 20261228.
1. Movement & walls (10): WASD/arrows move @; walls block; blocked move costs no turn (turn counter unchanged).
2. Procedural dungeon (15): rooms+corridors differ per seed (change seed, New run); same seed reproduces identical layout; stairs > always reachable.
3. FOV (10): only lit radius visible; explored tiles stay dimly remembered; enemies/items appear only when lit.
4. Combat (15): bump enemy to attack, log shows damage, enemy HP bar drops; adjacent enemy hits back each turn; archer shoots at range (floor 3+); death screen locks input, R restarts.
5. Loot & progression (15): gold/potion/weapon/armor pickup via walking over; better gear auto-equips with log; Q heals (refused at full HP); kills grant XP, level-up raises max HP.
6. Descent & scaling (15): > on stairs descends; enemy count/strength rises per floor; traps (^) damage once (including dodge-roll landings); bosses every 5 floors (Cerberus 10, Demon Butler 20, Tuantuan 30); every floor has 18 route rooms.
7. Win condition (10): killing floor-30 Tuantuan shows the waking-up ending;
   8/8 memory fragments trigger the awakening bonus; death deletes the save.
8. Determinism/tests (10): `node tests/test.mjs` prints 102 passed, exit 0;
   `node tests/balance.mjs` shows no farming collapse (max 3 draws/floor,
   boss hits land for real damage through stacked defence).
Pass bar: >=80 with no zero in items 1,2,4,8.
