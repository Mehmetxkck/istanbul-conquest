
import { GAME_CONFIG } from "../config/GameConfig.js";

export function getScale(x) {

    const progress = Math.max(
        0,
        Math.min(
            1,
            x / (GAME_CONFIG.MAP_SIZE - 1)
        )
    );

    return 0.65 + progress * 0.35;
}

export function toIso(x, y) {

    const center =
        (GAME_CONFIG.MAP_SIZE - 1) / 2;

    return {

        x: GAME_CONFIG.ORIGIN_X +
            (y - center) * GAME_CONFIG.TILE_WIDTH,

        y: GAME_CONFIG.ORIGIN_Y +
            x * GAME_CONFIG.TILE_HEIGHT,

        scale: getScale(x)
    };
}
