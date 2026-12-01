
export const GAME_CONFIG = {

    WIDTH: 720,
    HEIGHT: 1280,

    MAP_SIZE: 14,

    TILE_WIDTH: 720 / 14,
    TILE_HEIGHT: 30,

    ORIGIN_X: 360,
    ORIGIN_Y: 320,

    WALL_X: 0,
    WALL_HEALTH: 50000,

    LIKES_PER_ARCHER: 10,

    MAX_VISIBLE_SOLDIERS: 108,

    VISUAL_LIMITS: {
        janissary: 60,
        archer: 36,
        cavalry: 12
    }
};

export const UNIT_TYPES = {

    janissary: {
        health: 100,
        damage: 10,
        speed: 35,
        color: 0xa92d32
    },

    archer: {
        health: 80,
        damage: 15,
        speed: 30,
        color: 0x98713d
    },

    cavalry: {
        health: 250,
        damage: 35,
        speed: 65,
        color: 0x245b49
    }
};
