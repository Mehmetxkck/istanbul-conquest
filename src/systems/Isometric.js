
import { GAME_CONFIG } from "../config/GameConfig.js";

export const TILE_WIDTH = GAME_CONFIG.TILE_WIDTH;
export const TILE_HEIGHT = GAME_CONFIG.TILE_HEIGHT;

export function toIso(x, y) {
    return {
        x: GAME_CONFIG.ORIGIN_X
            + (x - y) * TILE_WIDTH / 2,

        y: GAME_CONFIG.ORIGIN_Y
            + (x + y) * TILE_HEIGHT / 2
    };
}
