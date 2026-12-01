
export const TILE_WIDTH = 64;
export const TILE_HEIGHT = 32;

export function toIso(x, y, originX = 360, originY = 220) {
    return {
        x: originX + (x - y) * TILE_WIDTH / 2,
        y: originY + (x + y) * TILE_HEIGHT / 2
    };
}
