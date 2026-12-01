
import { GAME_CONFIG } from "../config/GameConfig.js";

export const TILE_WIDTH = GAME_CONFIG.TILE_WIDTH;
export const TILE_HEIGHT = GAME_CONFIG.TILE_HEIGHT;

export function getScale(x) {

    const depth = x / (GAME_CONFIG.MAP_SIZE - 1);

    return 0.65 + depth * 0.35;
}

export function toIso(x, y) {

    const scale = getScale(x);

    const center = (GAME_CONFIG.MAP_SIZE - 1) / 2;

    return {
        x: GAME_CONFIG.ORIGIN_X
            + (y - center) * TILE_WIDTH * scale,

        y: GAME_CONFIG.ORIGIN_Y
            + x * TILE_HEIGHT,

        scale
    };
}
