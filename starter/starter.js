// TODO: implement a seeded roguelike. Required exports for the tests:
// createGame(seed) -> state {grid, player, enemies, items, floor, turn, over, log}
// act(state, {type:'move',dx,dy}|{type:'wait'}|{type:'potion'}|{type:'descend'}) -> bool
export const W = 48, H = 32;
export const T = { WALL: 0, FLOOR: 1, STAIRS: 2, TRAP: 3 };
export function createGame(seed = 1) { throw new Error('not implemented'); }
export function act(state, action) { throw new Error('not implemented'); }
export function computeFOV(state) { throw new Error('not implemented'); }
